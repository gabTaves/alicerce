<?php

declare(strict_types=1);

// Liga o site ao Green Panel pela ponte cms/alicerce.php, que o painel traz. Sem o painel, valem as versões
// vazias de inc/sem-painel.php, com as mesmas funções: doPainel(), comPainel(), marca(), comMarca()...

// O contrato que este site espera do painel. A tabela de compatibilidade está no README.
const CONTRATO_DO_PAINEL = 2;

$ponte = dirname(__DIR__) . '/cms/alicerce.php';
require_once is_file($ponte) ? $ponte : __DIR__ . '/sem-painel.php';
