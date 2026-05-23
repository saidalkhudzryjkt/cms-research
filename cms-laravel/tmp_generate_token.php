<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
$user = App\Models\User::with('role')->first();
if (!$user) {
    echo "no user\n";
    exit(1);
}
$jwt = (new App\Services\JwtService())->createAccessToken($user);
echo $jwt . "\n";
