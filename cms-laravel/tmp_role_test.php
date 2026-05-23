<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::find('49fc642c-40c2-45b2-9152-9d15bfa8676c');
if (! $user) {
    echo "NOUSER\n";
    exit(1);
}

echo "ROLE_ID=" . $user->role_id . "\n";
echo "ROLE_NAME=" . ($user->role?->name ?? 'NULL') . "\n";
