<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Http\Request;
use App\Http\Middleware\JwtAuthenticate;
use App\Http\Middleware\AuthorizeRoles;

$token = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0OWZjNjQyYy00MGMyLTQ1YjItOTE1Mi05ZDE1YmZhODY3NmMiLCJlbWFpbCI6InNhaWR3b3Jrc3VjY2Vzc0BnbWFpbC5jb20iLCJyb2xlIjoiZWRpdG9yIiwiaWF0IjoxNzc5Mzc5NDc3LCJleHAiOjE3Nzk0NjU4Nzd9.dXAppTdjyEi7DELU3T35xjGdMKsnIp_p5Bp6zANO8CM';

$request = Request::create('/api/v1/categories', 'POST');
$request->headers->set('Authorization', 'Bearer ' . $token);

$jwtAuth = new JwtAuthenticate();
$result = $jwtAuth->handle($request, function ($request) {
    echo "JwtAuthenticate passed\n";
    return $request;
});

if ($result instanceof Illuminate\Http\Response || $result instanceof Illuminate\Http\JsonResponse) {
    echo "JwtAuthenticate response: " . get_class($result) . "\n";
    echo $result->getContent() . "\n";
    exit;
}

$user = $request->user();
var_dump($user?->id);
var_dump($user?->role?->name);

$authRoles = new AuthorizeRoles();
$result2 = $authRoles->handle($request, function ($request) {
    echo "AuthorizeRoles passed\n";
    return 'ok';
}, 'admin,editor');

if ($result2 instanceof Illuminate\Http\Response || $result2 instanceof Illuminate\Http\JsonResponse) {
    echo "AuthorizeRoles response: " . get_class($result2) . "\n";
    echo $result2->getContent() . "\n";
    exit;
}

echo "Final result: ";
var_dump($result2);
