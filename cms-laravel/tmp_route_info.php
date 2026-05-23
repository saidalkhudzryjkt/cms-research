<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$router = $app->make(Illuminate\Routing\Router::class);
$routes = $router->getRoutes();
$target = 'api/v1/categories';
foreach ($routes as $route) {
    if (in_array('POST', $route->methods()) && trim($route->uri(), '/') === trim($target, '/')) {
        echo 'URI: ' . $route->uri() . "\n";
        echo 'Methods: ' . implode(',', $route->methods()) . "\n";
        echo 'Action: ' . $route->getActionName() . "\n";
        echo 'Middleware: ' . implode(',', $route->gatherMiddleware()) . "\n";
        echo 'Action middleware: ' . implode(',', $route->action['middleware'] ?? []) . "\n";
        echo 'Prefix: ' . ($route->getPrefix() ?? '') . "\n";
    }
}
