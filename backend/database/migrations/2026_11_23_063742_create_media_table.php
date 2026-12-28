
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->enum('type', [
                'anime',
                'drama',
                'manga',
                'light_novel'
            ]);
            $table->string('genre')->nullable();
            $table->text('description')->nullable();
            $table->year('release_year')->nullable();
            $table->string('poster_url')->nullable();
            $table->timestamps();

            $table->unique(['title', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
