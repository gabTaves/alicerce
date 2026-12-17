<?php
// Um campo de formulário com rótulo e, se houver, o aviso de erro.
//
// bloco('campo', [
//     'nome' => 'email',
//     'rotulo' => 'E-mail',
//     'valor' => $valores['email'] ?? '',
//     'erro' => $erros['email'] ?? '',
//     'atributos' => ['type' => 'email', 'maxlength' => 150, 'required' => true],
// ]);
// Com 'linhas' => 5, vira uma caixa de texto com essa altura.

$nome = $dados['nome'];
$valor = $dados['valor'] ?? '';
$erro = $dados['erro'] ?? '';
$linhas = $dados['linhas'] ?? 0;
$atributos = ($dados['atributos'] ?? []) + [
    'class' => classes(['form-control', 'is-invalid' => $erro]),
    'id' => $nome,
    'name' => $nome,
    'aria-invalid' => $erro ? 'true' : null,
    'aria-describedby' => $erro ? "erro-$nome" : null,
];
?>
<div class="mb-3">
    <label class="form-label" for="<?= e($nome) ?>"><?= e($dados['rotulo']) ?></label>
<?php if ($linhas): ?>
    <textarea <?= atributos($atributos + ['rows' => $linhas]) ?>><?= e($valor) ?></textarea>
<?php else: ?>
    <input <?= atributos($atributos + ['type' => 'text', 'value' => $valor]) ?>>
<?php endif; ?>
<?php if ($erro): ?>
    <div class="invalid-feedback" id="erro-<?= e($nome) ?>"><?= e($erro) ?></div>
<?php endif; ?>
</div>
