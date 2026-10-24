<?php
/**
 * Rangparia Vision - Database Connection Handler
 * Uses PDO with auto-initialization fallback and error containment.
 */

require_once __DIR__ . '/config.php';

class Database {
    private static ?PDO $instance = null;
    private static ?string $connectionError = null;

    private function __construct() {}
    private function __clone() {}

    public static function getInstance(): ?PDO {
        if (self::$instance === null) {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];

            try {
                self::$instance = new PDO($dsn, DB_USER, DB_PASS, $options);
            } catch (PDOException $e) {
                // If database does not exist, auto-create it and import schema
                if ($e->getCode() == 1049 || str_contains($e->getMessage(), 'Unknown database')) {
                    try {
                        $serverPdo = new PDO("mysql:host=" . DB_HOST . ";charset=" . DB_CHARSET, DB_USER, DB_PASS, $options);
                        $serverPdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                        self::$instance = new PDO($dsn, DB_USER, DB_PASS, $options);

                        $sqlFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'rangparia_opticals.sql';
                        if (file_exists($sqlFile)) {
                            $sql = file_get_contents($sqlFile);
                            self::$instance->exec($sql);
                        }
                    } catch (Exception $inner) {
                        self::$connectionError = $inner->getMessage();
                        return null;
                    }
                } else {
                    self::$connectionError = $e->getMessage();
                    return null;
                }
            }
        }
        return self::$instance;
    }

    public static function getError(): ?string {
        return self::$connectionError;
    }
}

// Global convenience function
function getDB(): ?PDO {
    return Database::getInstance();
}
