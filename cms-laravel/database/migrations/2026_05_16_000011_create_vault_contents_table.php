<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('vault_contents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('summary');
            $table->json('content');
            $table->string('tier');
            $table->timestamps();
            $table->softDeletes();
            $table->index(['tier', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vault_contents');
    }
};
