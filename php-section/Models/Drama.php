<?php
declare(strict_types=1);

namespace FlipPlay\Models;

final class Drama extends Media
{
    public function __construct(
        int $id,
        string $title,
        string $genre,
        string $description,
        private string $status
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
        return 'Drama';
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function getDetails(): string
    {
        return parent::getDetails()
            . ' | Status: '
            . $this->status;
    }
}
