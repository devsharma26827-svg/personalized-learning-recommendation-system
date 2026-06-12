import pool from '../config/db.js';

export const savePreferences = async (req, res) => {
    try {
        const { interests, skill_level, goals } = req.body;
        const userId = req.user.id; // From auth middleware

        if (!interests || !skill_level || !goals) {
            return res.status(400).json({ error: 'Please provide all preferences (interests, skill_level, goals)' });
        }

        await pool.query(
            'UPDATE users SET interests = ?, skill_level = ?, goals = ? WHERE id = ?',
            [JSON.stringify(interests), skill_level, goals, userId]
        );

        const [updatedUsers] = await pool.query(
            'SELECT id, name, email, interests, skill_level, goals FROM users WHERE id = ?',
            [userId]
        );

        res.json(updatedUsers[0]);
    } catch (error) {
        console.error('Save preferences error:', error);
        res.status(500).json({ error: 'Server error while saving preferences' });
    }
};

export const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const [users] = await pool.query(
            'SELECT id, name, email, interests, skill_level, goals, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(users[0]);
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Server error while fetching profile' });
    }
};
