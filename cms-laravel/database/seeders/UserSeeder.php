<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $adminRole = \App\Models\Role::where('name', 'admin')->first();
        $editorRole = \App\Models\Role::where('name', 'editor')->first();

        $users = [
            [
                'id' => (string) Str::uuid(),
                'username' => 'admin',
                'email' => 'admin@cmd-research.dev',
                'password' => Hash::make('password'), // Change this in production
                'status' => 'ACTIVE',
                'role_id' => $adminRole->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => (string) Str::uuid(),
                'username' => 'editor',
                'email' => 'editor@cmd-research.dev',
                'password' => Hash::make('password'), // Change this in production
                'status' => 'ACTIVE',
                'role_id' => $editorRole->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => (string) Str::uuid(),
                'username' => 'said',
                'email' => 'saidworksuccess@gmail.com',
                'password' => Hash::make('M@taion123'), // Change this in production
                'status' => 'ACTIVE',
                'role_id' => $editorRole->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        \App\Models\User::insert($users);
    }
}
