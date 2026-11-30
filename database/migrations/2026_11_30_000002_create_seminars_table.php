<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seminars', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('venue');
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->dateTime('attendance_opens_at');
            $table->dateTime('attendance_closes_at');
            $table->string('cover_image')->nullable();
            $table->string('status', 20)->default('draft')->index();
            $table->timestamps();

            $table->index(['status', 'attendance_opens_at', 'attendance_closes_at'], 'seminars_accepting_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seminars');
    }
};
