<?php
/* ============================================
   save_inquiry.php
   Handles two actions from the chatbot:

   1) action = "create"  -> Insert a new inquiry row as soon as the
      user has entered their name + phone number. Returns the new id.

   2) action = "update"  -> Update the remaining fields (course,
      center, qualification, city) for the row created above,
      identified by the returned id.

   All inputs are validated server-side and written via PDO
   prepared statements.
   ============================================ */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // adjust for production
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// ---- Database configuration (edit these) ----
$DB_HOST = 'localhost';
$DB_NAME = 'institute_db';
$DB_USER = 'root';
$DB_PASS = '';

function respond($success, $message = '', $extra = []) {
    echo json_encode(array_merge(
        ['success' => $success, 'message' => $message],
        $extra
    ));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed');
}

$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) respond(false, 'Invalid request body');

$action = $data['action'] ?? 'create';

/* ---------- Field validators ---------- */
function vName($v) {
    return strlen($v) >= 2 && strlen($v) <= 100
        && preg_match("/^[a-zA-Z\s.'-]+$/", $v);
}
function vPhone(&$v) {
    $v = preg_replace('/^(?:0|91)/', '', preg_replace('/\D/', '', $v));
    return (bool) preg_match('/^[6-9]\d{9}$/', $v);
}
function vShort($v, $min = 1, $max = 100) {
    return strlen($v) >= $min && strlen($v) <= $max;
}

/* ---------- DB connect ---------- */
try {
    $pdo = new PDO(
        "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
        $DB_USER, $DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
         PDO::ATTR_EMULATE_PREPARES => false]
    );
} catch (PDOException $e) {
    respond(false, 'Database connection failed');
}

/* ---------- Whitelist helper ---------- */
function whitelisted($pdo, $table, $value) {
    $stmt = $pdo->prepare("SELECT 1 FROM $table WHERE name = ? AND is_active = 1");
    $stmt->execute([$value]);
    return (bool) $stmt->fetchColumn();
}

/* ============================================
   ACTION: create  (name + phone -> new row)
   ============================================ */
if ($action === 'create') {
    $name  = trim($data['name']  ?? '');
    $phone = trim($data['phone'] ?? '');

    if (!vName($name))   respond(false, 'Invalid name');
    if (!vPhone($phone)) respond(false, 'Invalid phone number');

    try {
        $stmt = $pdo->prepare(
            'INSERT INTO inquiries (name, phone, created_at)
             VALUES (:name, :phone, NOW())'
        );
        $stmt->execute([':name' => $name, ':phone' => $phone]);
        respond(true, 'Inquiry created', ['id' => (int) $pdo->lastInsertId()]);
    } catch (PDOException $e) {
        respond(false, 'Failed to create inquiry');
    }
}

/* ============================================
   ACTION: update  (fill remaining fields)
   ============================================ */
if ($action === 'update') {
    $id = (int) ($data['id'] ?? 0);
    if ($id <= 0) respond(false, 'Invalid inquiry id');

    // Build dynamic SET clause from whichever fields were provided.
    $fields = [];
    $params = [':id' => $id];

    if (isset($data['course'])) {
        $course = trim($data['course']);
        if (!vShort($course) || !whitelisted($pdo, 'courses', $course))
            respond(false, 'Invalid course');
        $fields[] = 'course = :course';
        $params[':course'] = $course;
    }
    if (isset($data['center'])) {
        $center = trim($data['center']);
        if (!vShort($center) || !whitelisted($pdo, 'centers', $center))
            respond(false, 'Invalid center');
        $fields[] = 'center = :center';
        $params[':center'] = $center;
    }
    if (isset($data['qualification'])) {
        $q = trim($data['qualification']);
        if (!vShort($q) || !whitelisted($pdo, 'qualifications', $q))
            respond(false, 'Invalid qualification');
        $fields[] = 'qualification = :qualification';
        $params[':qualification'] = $q;
    }
    if (isset($data['city'])) {
        $city = trim($data['city']);
        if (!vShort($city, 2)) respond(false, 'Invalid city');
        $fields[] = 'city = :city';
        $params[':city'] = $city;
    }

    if (!$fields) respond(false, 'No fields to update');

    try {
        $sql = 'UPDATE inquiries SET ' . implode(', ', $fields) . ' WHERE id = :id';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        respond(true, 'Inquiry updated', ['id' => $id]);
    } catch (PDOException $e) {
        respond(false, 'Failed to update inquiry');
    }
}

respond(false, 'Unknown action');
