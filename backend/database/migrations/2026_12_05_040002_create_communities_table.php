<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('communities', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('tagline');
            $table->text('description');
            $table->text('vision')->nullable();
            $table->json('missions')->nullable();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->json('tags')->nullable();
            $table->string('district', 80);
            $table->string('address')->default('');
            $table->double('lat')->default(0.51);
            $table->double('lng')->default(101.45);
            $table->json('city_pos')->nullable();
            $table->date('founded_date')->nullable();
            $table->unsignedInteger('member_count')->default(1);
            $table->boolean('is_active')->default(true);
            $table->enum('status', ['pending', 'approved', 'revision', 'suspended'])->default('pending');
            $table->text('review_note')->nullable();
            $table->string('cover_url')->nullable();
            $table->json('gallery_urls')->nullable();
            $table->string('contact_phone', 40)->default('');
            $table->string('contact_email')->default('');
            $table->json('socials')->nullable();
            $table->foreignId('organizer_id')->constrained('users')->cascadeOnDelete();
            $table->string('schedule_summary')->default('');
            $table->timestamps();

            $table->index(['status', 'district']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('communities');
    }
};
