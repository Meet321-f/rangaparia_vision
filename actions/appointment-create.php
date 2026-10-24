<?php
/**
 * Rangparia Vision - Appointment Creation Handler
 * Requires Customer Authentication before submission.
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireLogin(BASE_URL . 'appointment.php');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ' . BASE_URL . 'appointment.php');
    exit;
}

if (!csrf_verify($_POST['csrf_token'] ?? '')) {
    setFlash('danger', 'Security token invalid or expired. Please retry.');
    header('Location: ' . BASE_URL . 'appointment.php');
    exit;
}

$currentUser = getCurrentUser();
$userId = $currentUser['id'];

$fullName        = trim($_POST['full_name'] ?? '');
$email           = trim($_POST['email'] ?? '');
$phone           = trim($_POST['phone'] ?? '');
$appointmentDate = trim($_POST['appointment_date'] ?? '');
$preferredTime   = trim($_POST['preferred_time'] ?? '');
$serviceType     = trim($_POST['service_type'] ?? 'Comprehensive Eye Exam');
$notes           = trim($_POST['notes'] ?? '');

if (empty($fullName) || empty($email) || empty($phone) || empty($appointmentDate) || empty($preferredTime)) {
    setFlash('danger', 'Please provide all mandatory appointment details.');
    header('Location: ' . BASE_URL . 'appointment.php');
    exit;
}

// Ensure appointment date is in the future
if (strtotime($appointmentDate) < strtotime(date('Y-m-d'))) {
    setFlash('danger', 'Appointment date must be scheduled for today or a future date.');
    header('Location: ' . BASE_URL . 'appointment.php');
    exit;
}

$db = getDB();
if (!$db) {
    setFlash('danger', 'Database service currently unavailable.');
    header('Location: ' . BASE_URL . 'appointment.php');
    exit;
}

$appointmentNumber = 'RP-APT-' . strtoupper(substr(uniqid(), -6));

try {
    $stmt = $db->prepare("
        INSERT INTO appointments 
        (appointment_number, user_id, full_name, email, phone, appointment_date, preferred_time, service_type, notes, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    ");
    $stmt->execute([
        $appointmentNumber,
        $userId,
        $fullName,
        $email,
        $phone,
        $appointmentDate,
        $preferredTime,
        $serviceType,
        $notes
    ]);

    setFlash('success', 'Your eye examination has been successfully scheduled! Booking Reference: ' . $appointmentNumber . '. Our Bilimora optometrist clinic will contact you shortly.');
    header('Location: ' . BASE_URL . 'appointment.php?success=' . urlencode($appointmentNumber));
    exit;
} catch (PDOException $e) {
    setFlash('danger', 'Failed to record appointment: ' . $e->getMessage());
    header('Location: ' . BASE_URL . 'appointment.php');
    exit;
}
