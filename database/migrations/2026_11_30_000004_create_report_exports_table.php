<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('report_exports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seminar_id')->constrained()->cascadeOnDelete();
            $table->string('type', 30)->default('google_sheets');
            $table->string('status', 20)->default('queued')->index();
            $table->date('date_from')->nullable();
            $table->date('date_to')->nullable();
            $table->string('spreadsheet_id')->nullable();
            $table->string('spreadsheet_url', 500)->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_exports');
    }
};
