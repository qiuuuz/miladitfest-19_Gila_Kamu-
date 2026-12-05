<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->foreignId('community_id')->constrained('communities')->cascadeOnDelete();
            $table->string('title');
            $table->text('description');
            $table->enum('event_type', [
                'Seminar',
                'Workshop',
                'Aksi Sosial',
                'Kompetisi',
                'Acara Budaya',
                'Lainnya',
            ])->default('Workshop');
            $table->date('event_date');
            $table->string('time_range', 60);
            $table->string('district', 80);
            $table->string('venue');
            $table->enum('mode', ['Luring', 'Daring', 'Hibrida'])->default('Luring');
            $table->unsignedInteger('capacity')->default(100);
            $table->unsignedInteger('registered_count')->default(0);
            $table->enum('status', ['available', 'upcoming', 'ended'])->default('available');
            $table->string('cover_url')->nullable();
            $table->text('registration_info')->nullable();
            $table->timestamps();

            $table->index(['status', 'event_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
