<?php
declare(strict_types=1);

namespace FlipPlay\Models;

final class Anime extends Media
{
    public function __construct(
        int $id,
        string $title,
        string $genre,
        string $description,
        private int $episodes
    ) {
        parent::__construct(
            $id,
            $title,
            $genre,
            $description
        );
    }

    public function getType(): string
    {
        return 'Anime';
    }

    public function getEpisodes(): int
    {
        return $this->episodes;
    }

    public function getDetails(): string
    {
        return parent::getDetails()
            . ' | Episode: '
            . $this->episodes;
    }
}
