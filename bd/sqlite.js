import * as SQLite from 'expo-sqlite';

const DATABASE_FILENAME = "app_coordinates.db";

let _databaseInstance = null;

const initializeSchema = (database) => {
    database.execSync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS user_positions (
            pk_id INTEGER PRIMARY KEY AUTOINCREMENT,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
};

export const connectToDatabase = () => {
    if (!_databaseInstance) {
        _databaseInstance = SQLite.openDatabaseSync(DATABASE_FILENAME);
        
        initializeSchema(_databaseInstance);
    }

    return _databaseInstance;
};