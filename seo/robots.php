<?php

declare(strict_types=1);

// Atende /robots.txt. O sitemap só é citado quando o endereço está preenchido em inc/site.php.
require_once __DIR__ . '/../inc/site.php';

header('Content-Type: text/plain; charset=utf-8');
echo "User-agent: *\nDisallow:\n";
if ($site['url'] !== '') {
    echo "\nSitemap: {$site['url']}/sitemap.xml\n";
}
