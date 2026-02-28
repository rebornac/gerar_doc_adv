let tipoAtual = "";

function abrirFormulario(tipo){
    tipoAtual = tipo;
    document.getElementById("formulario").classList.remove("hidden");
    document.getElementById("historico").classList.add("hidden");
    document.getElementById("tituloDocumento").innerText =
        tipo.charAt(0).toUpperCase()+tipo.slice(1);
}

function carregarImagem(url, transparencia = 1){
    return new Promise(resolve=>{
        let img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = function(){
            let canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            let ctx = canvas.getContext("2d");
            ctx.globalAlpha = transparencia;
            ctx.drawImage(img,0,0);
            resolve(canvas.toDataURL("image/png"));
        };
        img.src = url;
    });
}
const alturaCabecalho = 24;
async function adicionarCabecalho(doc){
    doc.setFillColor(15,15,15);
    doc.rect(0,0,210,alturaCabecalho,"F");

    doc.setDrawColor(201,162,39);
    doc.setLineWidth(0.8);
   doc.line(0,alturaCabecalho,210,alturaCabecalho);

    let logo = await carregarImagem("logo.png",1);
    doc.addImage(logo,"PNG",60,3,90,20);
}

async function adicionarMarcaDagua(doc){
    let img = await carregarImagem("monograma.png",0.04);
    doc.addImage(img,"PNG",35,85,140,140);
}

function adicionarRodape(doc){
    let paginas = doc.getNumberOfPages();

    for(let i=1;i<=paginas;i++){
        doc.setPage(i);

        doc.setDrawColor(201,162,39);
        doc.setLineWidth(0.5);
        doc.line(20,287,190,287);

        doc.setFont("times","normal");
        doc.setFontSize(9);

        doc.text(
            "SARA PRISCILA CAVALCANTI | ADVOCACIA & CONSULTORIA JURÍDICA",
            105,
            292,
            {align:"center"}
        );

        doc.text(`Página ${i} de ${paginas}`,190,297,{align:"right"});
    }
}

async function gerarDocumento(){

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF("p","mm","a4");

    let nome = document.getElementById("nome").value;
    let rg = document.getElementById("rg").value;
    let cpf = document.getElementById("cpf").value;
    let nacionalidade = document.getElementById("nacionalidade").value;
    let estadoCivil = document.getElementById("estadoCivil").value;
    let profissao = document.getElementById("profissao").value;
    let endereco = document.getElementById("endereco").value;
    let data = new Date().toLocaleDateString('pt-BR');

    let y = 35;
    let margem = 30;
    let larguraTexto = 150;
    let limite = 260;

    await adicionarCabecalho(doc);
    await adicionarMarcaDagua(doc);

    doc.setFont("times","normal");
    doc.setFontSize(12);

    async function novaPagina(){
        doc.addPage();
        await adicionarCabecalho(doc);
        await adicionarMarcaDagua(doc);
        y = 35;
    }

    async function p(texto){
        let linhas = doc.splitTextToSize(texto,larguraTexto);
        for(let linha of linhas){
            if(y > limite){
                await novaPagina();
            }
            doc.text(linha,margem,y);
            y+=7;
        }
        y+=6;
    }

    async function titulo(texto){
        if(y > limite){
            await novaPagina();
        }

        doc.setFont("times","bold");
        doc.text(texto.toUpperCase(),margem,y);
        y+=4;

        doc.setDrawColor(201,162,39);
        doc.line(margem,y,margem+70,y);

        y+=8;
        doc.setFont("times","normal");
    }

    async function blocoAssinatura(dupla=false){

    const alturaBloco = 22;
    const limiteSeguro = 270;
    const posicaoFinalCurto = 255;

    // Se for contrato → NÃO forçar descida
    if(tipoAtual === "contrato"){

        if(y + alturaBloco > limiteSeguro){
            await novaPagina();
        }

        // mantém assinatura logo após o texto

    }else{

        // Para documentos curtos → fixa no final
        if(y + alturaBloco <= limiteSeguro){
            if(y < posicaoFinalCurto){
                y = posicaoFinalCurto;
            }
        }else{
            await novaPagina();
            y = posicaoFinalCurto;
        }
    }

    if(dupla){
        doc.line(margem,y,margem+60,y);
        doc.line(120,y,180,y);

        y+=6;
        doc.text(nome.toUpperCase(),margem,y);
        doc.text("SARA PRISCILA F P CAVALCANTI",120,y);
    }else{
        doc.line(margem,y,margem+60,y);
        y+=6;
        doc.text(nome.toUpperCase(),margem,y);
    }
}

    // ================= CONTRATO =================

    if(tipoAtual === "contrato"){

        doc.setFont("times","bold");
        doc.text("CONTRATO DE HONORÁRIOS ADVOCATÍCIOS",105,y,{align:"center"});
        y+=15;
        doc.setFont("times","normal");

        await p(`Pelo presente instrumento particular, de um lado ${nome}, ${nacionalidade}, ${estadoCivil}, ${profissao}, portador(a) do RG nº ${rg} e CPF nº ${cpf}, residente e domiciliado(a) à ${endereco}, doravante denominado(a) CONTRATANTE;`);

        await p(`E, de outro lado, SARA PRISCILA FERREIRA PEREIRA CAVALCANTI, advogada inscrita na OAB/RJ sob o nº 249108, com endereço eletrônico saracavalcanti.adv@gmail.com, doravante denominada ADVOGADA;`);

        await p("Têm entre si justo e contratado o que segue:");

        await titulo("Cláusula 1ª – Do Objeto");
        await p("O presente contrato tem por objeto a prestação de serviços advocatícios consistentes no ajuizamento e acompanhamento de Reclamação Trabalhista referente a verbas rescisórias, incluindo todos os atos processuais necessários até a segunda instância.");

        await titulo("Cláusula 2ª – Dos Honorários");
        await p("Em caso de êxito, a CONTRATANTE pagará à ADVOGADA honorários correspondentes a 30% (trinta por cento) sobre o proveito econômico bruto obtido ao final da demanda.");
        await p("Em caso de insucesso, não será devido honorário de êxito.");
        await p("Despesas processuais extraordinárias não estão incluídas e serão cobradas separadamente.");

        await titulo("Cláusula 3ª – Das Obrigações do Contratante");
        await p("I – Fornecer documentação necessária;");
        await p("II – Arcar com custas e despesas;");
        await p("III – Comunicar alterações de contato;");
        await p("IV – Cumprir os pagamentos ajustados.");
        await p("O descumprimento implicará multa de 20%, acrescida de juros de 1% ao mês e correção monetária.");

        await titulo("Cláusula 4ª – Das Obrigações da Advogada");
        await p("I – Elaborar a peça inicial em até 30 dias úteis;");
        await p("II – Manter o contratante informado;");
        await p("III – Atuar com diligência e ética profissional;");
        await p("IV – Prestar esclarecimentos quando solicitado.");

        await titulo("Cláusula 5ª – Da Desistência");
        await p("Após o ajuizamento, será devido 10% sobre o valor da causa.");
        await p("Antes do ajuizamento, valor proporcional conforme tabela da OAB.");

        await titulo("Cláusula 6ª – Da Vigência");
        await p("O contrato vigorará até o cumprimento integral das obrigações pactuadas.");

        await titulo("Cláusula 7ª – Do Foro");
        await p("Fica eleito o Foro da Comarca do Rio de Janeiro, com renúncia a qualquer outro.");

        await p(`Rio de Janeiro, ${data}.`);

        await blocoAssinatura(true);
    }

    // ================= PROCURAÇÃO =================

    if(tipoAtual === "procuracao"){

        doc.setFont("times","bold");
        doc.text("PROCURAÇÃO",105,y,{align:"center"});
        y+=15;
        doc.setFont("times","normal");

        await p(`${nome}, RG ${rg}, CPF ${cpf}, ${nacionalidade}, ${estadoCivil}, ${profissao}, residente à ${endereco}, nomeia como sua advogada Sara Priscila Ferreira Pereira Cavalcanti, OAB/RJ 249108.`);

        await titulo("Poderes");
        await p("Concede poderes 'ad judicia et extra', inclusive para receber e dar quitação, firmar compromisso, desistir, transigir, celebrar acordo, renunciar ao excedente de 60 salários mínimos no âmbito do Juizado Especial Federal, bem como receber citações e intimações.");

        await p(`Rio de Janeiro, ${data}.`);

        await blocoAssinatura(false);
    }

    // ================= HIPOSSUFICIÊNCIA =================

    if(tipoAtual === "hipossuficiencia"){

        doc.setFont("times","bold");
        doc.text("DECLARAÇÃO DE HIPOSSUFICIÊNCIA",105,y,{align:"center"});
        y+=15;
        doc.setFont("times","normal");

        await p(`${nome}, RG ${rg}, CPF ${cpf}, declara, nos termos do art. 5º, LXXIV da Constituição Federal e art. 98 do Código de Processo Civil, que não possui condições financeiras de arcar com custas processuais sem prejuízo do próprio sustento e de sua família.`);
        await p("Declara estar ciente das sanções legais em caso de falsidade.");

        await p(`Rio de Janeiro, ${data}.`);

        await blocoAssinatura(false);
    }

    // ================= RENÚNCIA =================

    if(tipoAtual === "renuncia"){

        doc.setFont("times","bold");
        doc.text("TERMO DE RENÚNCIA",105,y,{align:"center"});
        y+=15;
        doc.setFont("times","normal");

        await p(`${nome}, CPF ${cpf}, RG ${rg}, declara que RENUNCIA EXPRESSAMENTE aos valores que excederem 60 (sessenta) salários mínimos, nos termos do art. 3º da Lei nº 10.259/2001.`);

        await p(`Rio de Janeiro, ${data}.`);

        await blocoAssinatura(false);
    }

    adicionarRodape(doc);
    doc.save(nome.replaceAll(" ","_")+"_"+tipoAtual+".pdf");
}