import pool from '../config/db.js';
import { generateLearningPathAPI, recommendNextActionAPI } from '../services/aiService.js';

export const generatePath = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Ensure user has preferences using a subquery/join
        const [users] = await pool.query('SELECT interests, skill_level, goals FROM users WHERE id = ?', [userId]);
        const user = users[0];

        if (!user || (!user.interests || user.interests.length === 0) || !user.skill_level || !user.goals) {
            return res.status(400).json({ error: 'User profile incomplete. Please set preferences.' });
        }

        // Call AI Layer
        const aiResponse = await generateLearningPathAPI(user.interests, user.skill_level, user.goals);

        // Delete old paths (optional logic: reset if generating new)
        await pool.query('DELETE FROM learning_paths WHERE user_id = ?', [userId]);

        // Save Path
        const [pathResult] = await pool.query(
            'INSERT INTO learning_paths (user_id, title, description) VALUES (?, ?, ?)',
            [userId, aiResponse.path_title, aiResponse.description]
        );
        const pathId = pathResult.insertId;

        // Save Topics
        let orderIndex = 1;
        for (const topic of aiResponse.topics) {
            await pool.query(
                'INSERT INTO topics (path_id, title, description, resources, status, order_index) VALUES (?, ?, ?, ?, ?, ?)',
                [pathId, topic.title, topic.description, JSON.stringify(topic.resources), 'pending', orderIndex]
            );
            orderIndex++;
        }

        res.status(201).json({ message: 'Learning path generated successfully', pathId });
    } catch (error) {
        console.error('Generate Path Error:', error);
        res.status(500).json({ error: error.message || 'Server error while generating path' });
    }
};

export const getDashboardData = async (req, res) => {
    try {
        const userId = req.user.id;

        const [paths] = await pool.query('SELECT * FROM learning_paths WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [userId]);
        if (paths.length === 0) {
            return res.json({ hasPath: false });
        }

        const currentPath = paths[0];

        const [topics] = await pool.query('SELECT * FROM topics WHERE path_id = ? ORDER BY order_index ASC', [currentPath.id]);

        const completedTopics = topics.filter(t => t.status === 'completed');
        const progress = topics.length > 0 ? Math.round((completedTopics.length / topics.length) * 100) : 0;

        res.json({
            hasPath: true,
            path: currentPath,
            topics: topics,
            progress: progress
        });
    } catch (error) {
        console.error('Get Dashboard Error:', error);
        res.status(500).json({ error: 'Server error while fetching dashboard' });
    }
};

export const markTopicCompleted = async (req, res) => {
    try {
        const { topicId } = req.params;
        
        await pool.query(
            'UPDATE topics SET status = ? WHERE id = ?',
            ['completed', topicId]
        );

        const [topics] = await pool.query('SELECT * FROM topics WHERE id = ?', [topicId]);

        if (topics.length === 0) {
            return res.status(404).json({ error: 'Topic not found' });
        }

        res.json(topics[0]);
    } catch (error) {
        console.error('Mark Complete Error:', error);
        res.status(500).json({ error: 'Server error while updating topic status' });
    }
};

export const getNextRecommendation = async (req, res) => {
    try {
        const userId = req.user.id;

        const [paths] = await pool.query('SELECT id FROM learning_paths WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [userId]);
        if (paths.length === 0) {
            return res.status(400).json({ error: 'No active learning path found' });
        }

        const [allTopics] = await pool.query('SELECT * FROM topics WHERE path_id = ? ORDER BY order_index ASC', [paths[0].id]);

        const completedTopics = allTopics.filter(t => t.status === 'completed');
        const remainingTopics = allTopics.filter(t => t.status !== 'completed');

        // Call AI Layer
        const recommendation = await recommendNextActionAPI(completedTopics, remainingTopics);

        res.json(recommendation);
    } catch (error) {
        console.error('Recommendation Error:', error);
        res.status(500).json({ error: error.message || 'Server error while getting recommendation' });
    }
};
