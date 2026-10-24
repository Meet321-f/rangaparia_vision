<?php
/**
 * Rangparia Vision - Admin Appointment Management
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

// Handle Status & Remark Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_status') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $aptId   = (int)($_POST['appointment_id'] ?? 0);
        $status  = $_POST['status'] ?? 'pending';
        $remarks = trim($_POST['admin_remarks'] ?? '');

        $stmt = $db->prepare("UPDATE appointments SET status = ?, admin_remarks = ? WHERE id = ?");
        $stmt->execute([$status, $remarks, $aptId]);
        setFlash('success', 'Appointment booking updated.');
    }
    header('Location: ' . ADMIN_URL . 'appointments.php');
    exit;
}

// Fetch Appointments
$appointments = $db->query("SELECT * FROM appointments ORDER BY appointment_date DESC, id DESC")->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Appointments — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Eye Check-up Clinic Appointments</h1>
        <p>Review examination requests, schedule consultations, and log optometrist notes</p>
      </div>
    </header>

    <div class="admin-content-body">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <div class="card-box">
        <div class="card-box-header">
          <h2 class="card-box-title">Patient Appointments (<?= count($appointments) ?>)</h2>
        </div>

        <table class="admin-table">
          <thead>
            <tr>
              <th>Ref</th>
              <th>Patient</th>
              <th>Contact</th>
              <th>Date & Time</th>
              <th>Service Required</th>
              <th>Status</th>
              <th>Optometrist Remarks / Action</th>
            </tr>
          </thead>
          <tbody>
            <?php if (!empty($appointments)): ?>
              <?php foreach ($appointments as $apt): ?>
                <tr>
                  <td><strong><?= e($apt['appointment_number']) ?></strong></td>
                  <td>
                    <strong><?= e($apt['full_name']) ?></strong>
                    <?php if (!empty($apt['notes'])): ?>
                      <div style="font-size: 0.72rem; color: var(--gold-light); margin-top: 0.2rem;">
                        <em>Note: <?= e($apt['notes']) ?></em>
                      </div>
                    <?php endif; ?>
                  </td>
                  <td>
                    <div><?= e($apt['phone']) ?></div>
                    <div style="font-size: 0.72rem; color: var(--text-muted);"><?= e($apt['email']) ?></div>
                  </td>
                  <td>
                    <strong><?= date('d M Y', strtotime($apt['appointment_date'])) ?></strong>
                    <div style="font-size: 0.75rem; color: var(--text-muted);"><?= e($apt['preferred_time']) ?></div>
                  </td>
                  <td><?= e($apt['service_type']) ?></td>
                  <td>
                    <span class="status-pill status-<?= $apt['status'] === 'confirmed' ? 'delivered' : ($apt['status'] === 'completed' ? 'confirmed' : ($apt['status'] === 'cancelled' ? 'cancelled' : 'pending')) ?>">
                      <?= strtoupper(e($apt['status'])) ?>
                    </span>
                  </td>
                  <td>
                    <form method="POST" action="<?= ADMIN_URL ?>appointments.php" style="display: flex; gap: 0.4rem; align-items: center;">
                      <?= csrf_field() ?>
                      <input type="hidden" name="action" value="update_status">
                      <input type="hidden" name="appointment_id" value="<?= (int)$apt['id'] ?>">

                      <select name="status" style="padding: 0.35rem 0.5rem; font-size: 0.78rem;">
                        <option value="pending" <?= $apt['status'] === 'pending' ? 'selected' : '' ?>>Pending</option>
                        <option value="confirmed" <?= $apt['status'] === 'confirmed' ? 'selected' : '' ?>>Confirmed</option>
                        <option value="completed" <?= $apt['status'] === 'completed' ? 'selected' : '' ?>>Completed</option>
                        <option value="cancelled" <?= $apt['status'] === 'cancelled' ? 'selected' : '' ?>>Cancelled</option>
                      </select>

                      <input type="text" name="admin_remarks" value="<?= e($apt['admin_remarks'] ?? '') ?>" placeholder="Remarks" style="padding: 0.35rem 0.5rem; font-size: 0.78rem; width: 120px;">

                      <button type="submit" class="btn-admin btn-admin-secondary" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">Save</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            <?php else: ?>
              <tr>
                <td colspan="7" style="text-align: center; padding: 3rem; color: var(--admin-text-muted);">No clinic appointments recorded.</td>
              </tr>
            <?php endif; ?>
          </tbody>
        </table>
      </div>

    </div>
  </div>

</body>
</html>
