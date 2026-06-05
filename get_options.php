<?php
/* ============================================
   get_options.php
   Returns courses, centers, and qualifications from the database
   for the chatbot dropdowns.
   GET ?type=courses | centers | qualifications | all  (default: all)
   ============================================ */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

// ---- Database configuration (must match save_inquiry.php) ----
$DB_HOST = 'localhost';
$DB_NAME = 'institute_db';
$DB_USER = 'root';
$DB_PASS = '';

function respond($success, $payload = [], $message = '') {
    echo json_encode(array_merge(
        ['success' => $success, 'message' => $message],
        $payload
    ));
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
        $DB_USER, $DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
         PDO::ATTR_EMULATE_PREPARES => false]
    );
} catch (PDOException $e) {
    respond(false, [], 'Database connection failed');
}

$type = $_GET['type'] ?? 'all';
$out  = [];

function fetchList($pdo, $table) {
    $stmt = $pdo->query(
        "SELECT name FROM $table WHERE is_active = 1 ORDER BY sort_order, name"
    );
    return array_map(fn($r) => $r['name'], $stmt->fetchAll(PDO::FETCH_ASSOC));
}

try {
    if ($type === 'courses'        || $type === 'all') $out['courses']        = fetchList($pdo, 'courses');
    if ($type === 'centers'        || $type === 'all') $out['centers']        = fetchList($pdo, 'centers');
    if ($type === 'qualifications' || $type === 'all') $out['qualifications'] = fetchList($pdo, 'qualifications');
    respond(true, $out);
} catch (PDOException $e) {
    respond(false, [], 'Failed to load options');
}
