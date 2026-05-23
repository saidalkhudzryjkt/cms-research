<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            [
                'id' => (string) Str::uuid(),
                'name' => 'admin',
                'description' => 'Full access',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => (string) Str::uuid(),
                'name' => 'editor',
                'description' => 'Content management access',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        \App\Models\Role::insert($roles);
    }
}
