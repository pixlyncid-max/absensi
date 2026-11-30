<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seminar_id')->constrained()->cascadeOnDelete();
            $table->string('email');
            $table->string('full_name');
            $table->text('address');
            $table->string('institution');
            $table->string('phone', 30);
            $table->dateTime('attended_at');
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();

            $table->unique(['seminar_id', 'email'], 'attendances_seminar_email_unique');
            $table->index(['seminar_id', 'attended_at'], 'attendances_seminar_attended_at_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
