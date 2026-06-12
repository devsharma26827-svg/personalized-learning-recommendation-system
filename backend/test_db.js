import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

async function testConnection() {
    console.log('Testing connection with config:', {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    });

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });
        console.log('Successfully connected to the database!');
        
        const [rows] = await connection.execute('SHOW TABLES LIKE "users"');
        if (rows.length > 0) {
            console.log('Table "users" exists.');
        } else {
            console.log('Table "users" does NOT exist! You need to run schema.sql.');
        }
        
        await connection.end();
    } catch (error) {
        console.error('Connection failed!');
        console.error('Error Code:', error.code);
        console.error('Error Message:', error.message);
        
        if (error.code === 'ER_BAD_DB_ERROR') {
            console.log('\nHINT: The database "' + process.env.DB_NAME + '" does not exist. Create it first using: CREATE DATABASE ' + process.env.DB_NAME + ';');
        } else if (error.code === 'ECONNREFUSED') {
            console.log('\nHINT: MySQL server is not running or port is incorrect.');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\nHINT: Incorrect username or password.');
        }
    }
}

testConnection();
