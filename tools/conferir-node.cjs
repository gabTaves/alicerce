// Roda antes do dev, do build e do novo. Com um Node antigo, as ferramentas falham com mensagens que não ajudam.
const minimo = 26;
if (parseInt(process.versions.node, 10) < minimo) {
    console.error(
        `Este projeto usa o Node ${minimo}, e o ligado agora é o ${process.versions.node}. Rode: nvm use 26.15.0`,
    );
    process.exit(1);
}
