<?php
declare(strict_types=1);

namespace FlipPlay\Models;

abstract class Media
{
    public function __construct(
        protected int $id,
        protected string $title,
        protected string $genre,
        protected string $description
    ) {}

    public function getId(): int
    {
        return $this->id;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getGenre(): string
    {
        return $this->genre;
    }

    public function getDescription(): string
    {
        return $this->description;
    }

    abstract public function getType(): string;

    public function getDetails(): string
    {
        return sprintf(
            '[%s] %s | Genre: %s | %s',
            $this->getType(),
            $this->title,
            $this->genre,
            $this->description
        );
    }
}
