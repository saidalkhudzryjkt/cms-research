<?php
$url = 'http://127.0.0.1:8000/api/v1/categories';
$data = [
    'name' => 'Test Category',
    'slug' => 'test-category',
    'description' => 'Created for automated test',
];
$token = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0OWZjNjQyYy00MGMyLTQ1YjItOTE1Mi05ZDE1YmZhODY3NmMiLCJlbWFpbCI6InNhaWR3b3Jrc3VjY2Vzc0BnbWFpbC5jb20iLCJyb2xlIjoiZWRpdG9yIiwiaWF0IjoxNzc5Mzc5NDc3LCJleHAiOjE3Nzk0NjU4Nzd9.dXAppTdjyEi7DELU3T35xjGdMKsnIp_p5Bp6zANO8CM';
$options = [
    'http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\nAuthorization: Bearer $token\r\n",
        'content' => json_encode($data),
        'ignore_errors' => true,
    ],
];
$context = stream_context_create($options);
$result = file_get_contents($url, false, $context);
echo "STATUS:\n";
if (isset($http_response_header)) {
    foreach ($http_response_header as $header) {
        echo $header . "\n";
    }
}
echo "BODY:\n";
echo $result . "\n";
