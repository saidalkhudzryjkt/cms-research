<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::first();
if (! $user) {
    echo "NOUSER\n";
    exit(1);
}

echo "USER=" . $user->id . "\n";
$jwt = app(App\Services\JwtService::class);
echo "TOKEN=" . $jwt->createAccessToken($user) . "\n";
