# -*- coding: utf-8 -*-
"""Conteúdo trilíngue de "O Homem que Calculava" para o galer.ia.br.
Texto original (resumos, recontos e comentários); não reproduz o livro de Malba Tahan
nem o manual do professor da Record (2018), apenas os usa como referência."""

def T(pt, en, es):
    return {"pt": pt, "en": en, "es": es}

META = {
    "slug": "sifr",
    "marca": T("Sifr", "Sifr", "Sifr"),
    "marca_sub": T("O Homem que Calculava · Malba Tahan", "The Man Who Counted · Malba Tahan", "El hombre que calculaba · Malba Tahan"),
    "titulo": T("O Homem que Calculava", "The Man Who Counted", "El hombre que calculaba"),
    "sub": T("Malba Tahan · 1938", "Malba Tahan · 1938", "Malba Tahan · 1938"),
}

UI = {
    "nav_inicio": T("Início", "Home", "Inicio"),
    "nav_buscar": T("Buscar", "Search", "Buscar"),
    "nav_jornada": T("Jornada", "Journey", "Viaje"),
    "nav_desafios": T("Desafios", "Puzzles", "Desafíos"),
    "nav_personagens": T("Figuras", "People", "Figuras"),
    "nav_legado": T("Legado", "Legacy", "Legado"),
    "nav_aula": T("Sala", "Class", "Aula"),
    "nav_sobre": T("Sobre", "About", "Acerca"),
    "menu": T("Menu", "Menu", "Menú"),
    "idioma": T("Idioma", "Language", "Idioma"),
    "tema": T("Tema", "Theme", "Tema"),
    "escuro": T("Escuro", "Dark", "Oscuro"),
    "claro": T("Claro", "Light", "Claro"),
    "home_kicker": T("Uma viagem de Samarra a Bagdá", "A journey from Samarra to Baghdad", "Un viaje de Samarra a Bagdad"),
    "home_intro": T(
        "Beremiz Samir, um jovem pastor persa, enxerga números em tudo: nas árvores, nos pássaros, nos camelos de uma caravana. "
        "Ao lado do narrador Hank Tade-Maiá, ele atravessa o deserto rumo a Bagdá resolvendo partilhas impossíveis, desfazendo brigas com uma conta "
        "e ensinando que a matemática é também uma forma de justiça e de beleza. Percorra a jornada, enfrente os desafios e descubra o legado árabe por trás deles.",
        "Beremiz Samir, a young Persian shepherd, sees numbers in everything: in trees, in birds, in the camels of a caravan. "
        "With the narrator Hank Tade-Maiá, he crosses the desert toward Baghdad solving impossible inheritances, settling quarrels with a single sum "
        "and showing that mathematics is also a form of justice and of beauty. Follow the journey, take on the puzzles and discover the Arab legacy behind them.",
        "Beremiz Samir, un joven pastor persa, ve números en todo: en los árboles, en los pájaros, en los camellos de una caravana. "
        "Junto al narrador Hank Tade-Maiá, cruza el desierto rumbo a Bagdad resolviendo herencias imposibles, deshaciendo disputas con una cuenta "
        "y enseñando que la matemática es también una forma de justicia y de belleza. Recorre el viaje, enfrenta los desafíos y descubre el legado árabe que hay detrás."),
    "home_cta": T("Começar a jornada", "Begin the journey", "Comenzar el viaje"),
    "home_cta2": T("Ir aos desafios", "Go to the puzzles", "Ir a los desafíos"),
    "home_bism": T("Em nome de Deus, clemente e misericordioso", "In the name of God, the Compassionate, the Merciful", "En el nombre de Dios, clemente y misericordioso"),
    "home_atalhos": T("Explorar", "Explore", "Explorar"),
    "sc_jornada": T("Dez estações, de Samarra a Constantinopla", "Ten stations, from Samarra to Constantinople", "Diez estaciones, de Samarra a Constantinopla"),
    "sc_desafios": T("Oito enigmas para resolver com as mãos", "Eight puzzles to solve hands-on", "Ocho enigmas para resolver con las manos"),
    "sc_personagens": T("Quem é quem na história", "Who is who in the story", "Quién es quién en la historia"),
    "sc_legado": T("Álgebra, algarismos e palavras de origem árabe", "Algebra, numerals and words of Arabic origin", "Álgebra, cifras y palabras de origen árabe"),
    "sc_aula": T("Roteiro para professores e clubes de leitura", "A guide for teachers and reading clubs", "Guía para docentes y clubes de lectura"),
    "sc_sobre": T("O autor, a obra e o glossário", "The author, the book and the glossary", "El autor, la obra y el glosario"),
    "jornada_h": T("A jornada", "The journey", "El viaje"),
    "jornada_p": T(
        "Como nas Mil e uma noites, cada episódio se abre para o seguinte: uma história puxa outra, e o caminho é o fio que as costura. Toque numa estação para lê-la.",
        "As in the Thousand and One Nights, each episode opens onto the next: one story draws out another, and the road is the thread that sews them together. Tap a station to read it.",
        "Como en Las mil y una noches, cada episodio se abre al siguiente: una historia trae otra, y el camino es el hilo que las cose. Toca una estación para leerla."),
    "estacao": T("Estação", "Station", "Estación"),
    "ver_desafio": T("Resolver este desafio", "Solve this puzzle", "Resolver este desafío"),
    "anterior": T("Anterior", "Previous", "Anterior"),
    "proxima": T("Próxima", "Next", "Siguiente"),
    "voltar": T("Voltar", "Back", "Volver"),
    "desafios_h": T("Desafios", "Puzzles", "Desafíos"),
    "desafios_p": T(
        "Problemas que Beremiz resolve na história, recontados aqui para você experimentar antes de ver a resposta. Os resolvidos ficam marcados.",
        "Problems Beremiz solves in the story, retold here for you to try before seeing the answer. Solved ones are marked.",
        "Problemas que Beremiz resuelve en la historia, recontados aquí para que los pruebes antes de ver la respuesta. Los resueltos quedan marcados."),
    "resolvido": T("Resolvido", "Solved", "Resuelto"),
    "dica": T("Dica", "Hint", "Pista"),
    "solucao": T("Ver a solução", "Show the solution", "Ver la solución"),
    "ocultar": T("Ocultar", "Hide", "Ocultar"),
    "licao": T("O que está por trás", "What lies behind it", "Lo que hay detrás"),
    "reiniciar": T("Recomeçar", "Reset", "Reiniciar"),
    "verificar": T("Verificar", "Check", "Comprobar"),
    "certo": T("Certo! Beremiz ficaria satisfeito.", "Correct! Beremiz would be pleased.", "¡Correcto! Beremiz estaría satisfecho."),
    "errado": T("Ainda não. Tente de novo.", "Not yet. Try again.", "Todavía no. Inténtalo de nuevo."),
    # camelos
    "cam_herdeiro": T("Irmão", "Brother", "Hermano"),
    "cam_emprestar": T("Emprestar o camelo de Beremiz", "Lend Beremiz's camel", "Prestar el camello de Beremiz"),
    "cam_devolver": T("Retirar o camelo emprestado", "Take back the lent camel", "Retirar el camello prestado"),
    "cam_total": T("Camelos no rebanho", "Camels in the herd", "Camellos en el rebaño"),
    "cam_parte": T("Parte", "Share", "Parte"),
    "cam_recebe": T("recebe", "gets", "recibe"),
    "cam_sobra": T("Sobram", "Left over", "Sobran"),
    "cam_inexato": T("não é inteiro: ninguém aceita cortar um camelo", "not a whole number: nobody will cut up a camel", "no es entero: nadie acepta cortar un camello"),
    "cam_legenda": T("Cada ícone é um camelo; a cor mostra quem o recebe.", "Each icon is a camel; the colour shows who gets it.", "Cada icono es un camello; el color muestra quién lo recibe."),
    # pães
    "pao_pergunta": T("Como dividir as 8 moedas com justiça?", "How should the 8 coins be shared fairly?", "¿Cómo repartir las 8 monedas con justicia?"),
    "pao_beremiz": T("Beremiz (5 pães)", "Beremiz (5 loaves)", "Beremiz (5 panes)"),
    "pao_narrador": T("Narrador (3 pães)", "Narrator (3 loaves)", "Narrador (3 panes)"),
    "pao_terco": T("Cada pão em 3 pedaços: 24 terços, 8 para cada um dos três.", "Each loaf in 3 pieces: 24 thirds, 8 for each of the three.", "Cada pan en 3 trozos: 24 tercios, 8 para cada uno de los tres."),
    "pao_comeu": T("comeu", "ate", "comió"),
    "pao_deu": T("deu ao viajante", "gave the traveller", "dio al viajero"),
    "moedas": T("moedas", "coins", "monedas"),
    # jarras
    "jar_cheia": T("Cheias", "Full", "Llenas"),
    "jar_meia": T("Meio", "Half", "Medias"),
    "jar_vazia": T("Vazias", "Empty", "Vacías"),
    "jar_vinho": T("vinho", "wine", "vino"),
    "jar_jarras": T("jarras", "jars", "jarras"),
    "jar_resta": T("Ainda por distribuir", "Still to distribute", "Por repartir"),
    "jar_pessoa": T("Herdeiro", "Heir", "Heredero"),
    # quatro quatros
    "qq_alvo": T("Alvos de 0 a 20", "Targets 0 to 20", "Objetivos de 0 a 20"),
    "qq_digite": T("Escreva uma expressão com exatamente quatro algarismos 4", "Write an expression using exactly four 4s", "Escribe una expresión con exactamente cuatro cuatros"),
    "qq_ops": T("Vale: + − × ÷ ^ ( ) √ ! e números como 44 ou .4", "Allowed: + − × ÷ ^ ( ) √ ! and numbers such as 44 or .4", "Vale: + − × ÷ ^ ( ) √ ! y números como 44 o .4"),
    "qq_resultado": T("Resultado", "Result", "Resultado"),
    "qq_quatros": T("quatros usados", "fours used", "cuatros usados"),
    "qq_registrar": T("Registrar", "Record", "Registrar"),
    "qq_novo": T("Novo alvo alcançado:", "New target reached:", "Nuevo objetivo alcanzado:"),
    "qq_ja": T("Esse alvo já tinha sido alcançado.", "That target had already been reached.", "Ese objetivo ya se había alcanzado."),
    "qq_naoint": T("O resultado precisa ser um inteiro de 0 a 20.", "The result must be a whole number from 0 to 20.", "El resultado debe ser un entero de 0 a 20."),
    "qq_conta": T("Use exatamente quatro algarismos 4 (nenhum outro algarismo).", "Use exactly four 4s (no other digits).", "Usa exactamente cuatro cuatros (ningún otro dígito)."),
    "qq_invalida": T("Expressão inválida.", "Invalid expression.", "Expresión no válida."),
    "qq_alcancados": T("alcançados", "reached", "alcanzados"),
    # xadrez
    "xa_casa": T("Casa", "Square", "Casilla"),
    "xa_graos": T("grãos nesta casa", "grains on this square", "granos en esta casilla"),
    "xa_acum": T("grãos acumulados até aqui", "grains accumulated so far", "granos acumulados hasta aquí"),
    "xa_toque": T("Toque numa casa do tabuleiro.", "Tap a square on the board.", "Toca una casilla del tablero."),
    "xa_toneladas": T("≈ {t} toneladas de trigo (a 0,05 g por grão)", "≈ {t} tonnes of wheat (at 0.05 g per grain)", "≈ {t} toneladas de trigo (a 0,05 g por grano)"),
    "xa_ultima": T("Ir à última casa", "Go to the last square", "Ir a la última casilla"),
    # amigos
    "am_numero": T("Número", "Number", "Número"),
    "am_divisores": T("Divisores próprios", "Proper divisors", "Divisores propios"),
    "am_soma": T("Soma", "Sum", "Suma"),
    "am_par": T("{a} e {b} são números amigos!", "{a} and {b} are amicable numbers!", "¡{a} y {b} son números amigos!"),
    "am_perfeito": T("{a} é um número perfeito: amigo de si mesmo.", "{a} is a perfect number: its own friend.", "{a} es un número perfecto: amigo de sí mismo."),
    "am_nao": T("A soma dos divisores de {b} é {c}, não {a}: não formam par.", "The divisors of {b} add up to {c}, not {a}: no pair.", "Los divisores de {b} suman {c}, no {a}: no forman pareja."),
    "am_testar": T("Experimente:", "Try:", "Prueba:"),
    # quadrado
    "qm_escolha": T("Escolha uma casa e depois um número.", "Pick a cell, then a number.", "Elige una casilla y luego un número."),
    "qm_limpar": T("Apagar", "Clear", "Borrar"),
    "qm_somas": T("Somas: linhas, colunas e diagonais", "Sums: rows, columns and diagonals", "Sumas: filas, columnas y diagonales"),
    # véus
    "ve_toque": T("Toque em cada véu para alternar a cor dos olhos que você deduziu.", "Tap each veil to switch the eye colour you deduced.", "Toca cada velo para cambiar el color de ojos que dedujiste."),
    "ve_azul": T("azuis", "blue", "azules"),
    "ve_negro": T("negros", "black", "negros"),
    "ve_q": T("?", "?", "?"),
    "ve_jovem": T("Jovem", "Maiden", "Joven"),
    # personagens/legado/aula/sobre
    "pers_h": T("Figuras da história", "People of the story", "Figuras de la historia"),
    "pers_p": T("Os personagens da narrativa e as duas máscaras que o autor criou para si mesmo.", "The characters of the tale and the two masks the author created for himself.", "Los personajes del relato y las dos máscaras que el autor creó para sí mismo."),
    "leg_h": T("O legado árabe", "The Arab legacy", "El legado árabe"),
    "leg_p": T(
        "O livro é uma homenagem à ciência que floresceu em Bagdá e em todo o mundo islâmico entre os séculos VIII e XIII, e que chegou à Europa por traduções.",
        "The book pays tribute to the science that flourished in Baghdad and across the Islamic world between the 8th and 13th centuries, and reached Europe through translations.",
        "El libro rinde homenaje a la ciencia que floreció en Bagdad y en todo el mundo islámico entre los siglos VIII y XIII, y que llegó a Europa por medio de traducciones."),
    "leg_ideias": T("Ideias e sábios", "Ideas and scholars", "Ideas y sabios"),
    "leg_palavras": T("Palavras de origem árabe", "Words of Arabic origin", "Palabras de origen árabe"),
    "leg_palavras_p": T(
        "Muitas palavras chegaram ao português e ao espanhol pelos quase oito séculos de presença árabe na Península Ibérica — várias começam com al-, o artigo árabe. Toque numa palavra.",
        "Many words reached Portuguese and Spanish through nearly eight centuries of Arab presence in Iberia, and several passed on to English. Tap a word.",
        "Muchas palabras llegaron al español y al portugués por casi ocho siglos de presencia árabe en la Península Ibérica; varias empiezan con al-, el artículo árabe. Toca una palabra."),
    "leg_origem": T("do árabe", "from Arabic", "del árabe"),
    "aula_h": T("Sala de aula", "Classroom", "En el aula"),
    "aula_p": T(
        "Sugestões para professores e clubes de leitura, organizadas em antes, durante e depois da leitura, com propostas interdisciplinares.",
        "Suggestions for teachers and reading clubs, organised before, during and after reading, with cross-curricular proposals.",
        "Sugerencias para docentes y clubes de lectura, organizadas en antes, durante y después de la lectura, con propuestas interdisciplinarias."),
    "sobre_h": T("Sobre", "About", "Acerca"),
    "glossario": T("Glossário", "Glossary", "Glosario"),
    # busca
    "busca_ph": T("Buscar…", "Search…", "Buscar…"),
    "busca_limpar": T("Limpar", "Clear", "Limpiar"),
    "busca_res": T("{n} resultado(s)", "{n} result(s)", "{n} resultado(s)"),
    "busca_nada": T("Nada encontrado. Tente outra palavra.", "Nothing found. Try another word.", "Nada encontrado. Prueba otra palabra."),
    "busca_vazio": T("Busque por estações, desafios, figuras, palavras ou verbetes.", "Search stations, puzzles, people, words or glossary entries.", "Busca estaciones, desafíos, figuras, palabras o entradas del glosario."),
    "k_estacao": T("Estação", "Station", "Estación"),
    "k_desafio": T("Desafio", "Puzzle", "Desafío"),
    "k_figura": T("Figura", "Person", "Figura"),
    "k_ideia": T("Legado", "Legacy", "Legado"),
    "k_palavra": T("Palavra", "Word", "Palabra"),
    "k_aula": T("Sala de aula", "Classroom", "En el aula"),
    "k_sobre": T("Sobre", "About", "Acerca"),
    "k_glossario": T("Glossário", "Glossary", "Glosario"),
}

JORNADA = [
    {"id": "samarra", "lugar": T("Perto de Samarra", "Near Samarra", "Cerca de Samarra"),
     "titulo": T("O encontro na estrada", "The meeting on the road", "El encuentro en el camino"),
     "texto": T(
        "O narrador, Hank Tade-Maiá, volta de uma viagem e segue para Bagdá montado em seu camelo. Perto das ruínas de Samarra, encontra um jovem viajante que murmura números sem parar: conta de relance as árvores de um bosque, as aves de um bando, os animais de uma caravana distante.\n\n"
        "É Beremiz Samir, pastor persa. Ele conta que aprendeu a calcular vigiando rebanhos, quando contar ovelhas era a única maneira de não perder nenhuma; com o tempo, passou a contar tudo. Seu talento enriqueceu o patrão, que lhe deu alguns dias de folga. Impressionado, o narrador o convida a seguir com ele para Bagdá, onde um dom como aquele poderia servir ao governo.",
        "The narrator, Hank Tade-Maiá, is heading home to Baghdad on his camel. Near the ruins of Samarra he meets a young traveller who murmurs numbers without pause: at a glance he counts the trees of a grove, the birds of a flock, the animals of a distant caravan.\n\n"
        "He is Beremiz Samir, a Persian shepherd. He explains that he learned to calculate while watching flocks, when counting sheep was the only way to lose none; in time he began to count everything. His talent made his master rich, and the master granted him a few days' leave. Impressed, the narrator invites him to travel on to Baghdad, where such a gift could serve the government.",
        "El narrador, Hank Tade-Maiá, vuelve a Bagdad montado en su camello. Cerca de las ruinas de Samarra encuentra a un joven viajero que murmura números sin parar: cuenta de un vistazo los árboles de un bosque, las aves de una bandada, los animales de una caravana lejana.\n\n"
        "Es Beremiz Samir, pastor persa. Cuenta que aprendió a calcular vigilando rebaños, cuando contar ovejas era la única forma de no perder ninguna; con el tiempo pasó a contarlo todo. Su talento enriqueció a su patrón, que le concedió unos días de descanso. Impresionado, el narrador lo invita a seguir con él hasta Bagdad, donde un don así podría servir al gobierno."),
     "desafio": None},
    {"id": "heranca", "lugar": T("No deserto", "In the desert", "En el desierto"),
     "titulo": T("A herança dos 35 camelos", "The inheritance of 35 camels", "La herencia de los 35 camellos"),
     "texto": T(
        "Pouco depois, os dois encontram três irmãos discutindo aos gritos ao lado de um rebanho. O pai deixou 35 camelos: metade para o mais velho, um terço para o do meio e um nono para o caçula. Nenhuma das contas dá um número inteiro, e ninguém aceita sair perdendo.\n\n"
        "Beremiz pede ao narrador que empreste o próprio camelo à herança — para espanto do dono, que se vê a pé no meio do deserto. Com 36 animais, a divisão se faz sem sobressaltos, cada irmão recebe mais do que esperava, e ao fim ainda sobram dois camelos: um volta ao narrador e o outro fica com Beremiz, como recompensa pelo serviço.",
        "Soon afterwards the two come across three brothers shouting beside a herd. Their father left 35 camels: half to the eldest, a third to the middle one and a ninth to the youngest. None of the sums gives a whole number, and nobody will accept a loss.\n\n"
        "Beremiz asks the narrator to lend his own camel to the inheritance, to the dismay of its owner, who sees himself on foot in the middle of the desert. With 36 animals the division works out smoothly, each brother gets more than he expected, and two camels are still left over: one goes back to the narrator and the other stays with Beremiz as payment for his service.",
        "Poco después, los dos encuentran a tres hermanos que discuten a gritos junto a un rebaño. El padre dejó 35 camellos: la mitad para el mayor, un tercio para el mediano y un noveno para el menor. Ninguna cuenta da un número entero, y nadie acepta salir perdiendo.\n\n"
        "Beremiz pide al narrador que preste su propio camello a la herencia, para espanto de su dueño, que se ve a pie en medio del desierto. Con 36 animales el reparto sale limpio, cada hermano recibe más de lo que esperaba y aún sobran dos camellos: uno vuelve al narrador y el otro queda para Beremiz, como pago por su servicio."),
     "desafio": "camelos"},
    {"id": "paes", "lugar": T("Na estrada para Bagdá", "On the road to Baghdad", "En el camino a Bagdad"),
     "titulo": T("Os oito pães", "The eight loaves", "Los ocho panes"),
     "texto": T(
        "Mais adiante, encontram um rico viajante caído na areia, assaltado por bandidos e faminto. Beremiz tem cinco pães; o narrador, três. Os três dividem igualmente os oito pães até chegarem à cidade.\n\n"
        "Em Bagdá, o viajante agradecido paga oito moedas de ouro e propõe cinco para Beremiz e três para o narrador. Beremiz recusa: a conta justa, diz ele, é sete para um e uma para o outro — e então, generoso, abre mão da vantagem. O episódio mostra que a justiça de uma partilha depende do que cada um realmente deu, não do que cada um tinha.",
        "Further on they find a wealthy traveller lying in the sand, robbed by bandits and starving. Beremiz has five loaves; the narrator, three. The three of them share the eight loaves equally until they reach the city.\n\n"
        "In Baghdad the grateful traveller pays eight gold coins and suggests five for Beremiz and three for the narrator. Beremiz objects: the fair account, he says, is seven for one and one for the other, and then he generously gives up his advantage. The episode shows that a fair share depends on what each person actually gave, not on what each person had.",
        "Más adelante encuentran a un viajero rico tendido en la arena, asaltado por bandidos y hambriento. Beremiz tiene cinco panes; el narrador, tres. Los tres reparten por igual los ocho panes hasta llegar a la ciudad.\n\n"
        "En Bagdad, el viajero agradecido paga ocho monedas de oro y propone cinco para Beremiz y tres para el narrador. Beremiz se opone: la cuenta justa, dice, es siete para uno y una para el otro, y luego, generoso, renuncia a la ventaja. El episodio muestra que la justicia de un reparto depende de lo que cada uno dio de verdad, no de lo que cada uno tenía."),
     "desafio": "paes"},
    {"id": "bagda", "lugar": T("Bagdá", "Baghdad", "Bagdad"),
     "titulo": T("A cidade dos califas", "The city of the caliphs", "La ciudad de los califas"),
     "texto": T(
        "Na capital do califado, a fama do calculista corre depressa. Mercadores, hospedeiros e sábios o procuram com contas de aluguel, dívidas e pesagens. Em cada caso, Beremiz não só acerta o número: mostra por que ele é justo.\n\n"
        "O grão-vizir Maluf o contrata como secretário, e o narrador passa a servir como escriba. A partir daqui, a história se desenrola entre palácios, mercados e jardins, e cada visita traz uma pergunta nova.",
        "In the capital of the caliphate the counter's fame spreads quickly. Merchants, innkeepers and scholars seek him out with questions of rent, debts and weights. In each case Beremiz does more than get the number right: he shows why it is fair.\n\n"
        "The grand vizier Maluf hires him as secretary, and the narrator becomes a scribe. From here on the story unfolds among palaces, markets and gardens, and every visit brings a new question.",
        "En la capital del califato, la fama del calculista corre deprisa. Mercaderes, posaderos y sabios lo buscan con cuentas de alquiler, deudas y pesajes. En cada caso Beremiz no solo acierta el número: muestra por qué es justo.\n\n"
        "El gran visir Maluf lo contrata como secretario, y el narrador pasa a servir como escriba. Desde aquí la historia transcurre entre palacios, mercados y jardines, y cada visita trae una pregunta nueva."),
     "desafio": None},
    {"id": "corte", "lugar": T("Na corte do vizir", "At the vizier's court", "En la corte del visir"),
     "titulo": T("Partilhas e quatro quatros", "Shares and four fours", "Repartos y cuatro cuatros"),
     "texto": T(
        "Os desafios se multiplicam. Herdeiros brigam por jarras de vinho que não podem ser abertas nem transvasadas; um mercador quer saber quantos números se podem escrever usando apenas quatro algarismos 4. Beremiz resolve tudo com calma, e cada solução vira conversa sobre a história dos números.\n\n"
        "O narrador observa que, para o amigo, nenhum problema é só um problema: é uma porta para uma história, um provérbio ou uma lição sobre a vida.",
        "The challenges multiply. Heirs quarrel over jars of wine that may neither be opened nor poured off; a merchant wants to know how many numbers can be written using only four 4s. Beremiz calmly solves them all, and each solution turns into a conversation about the history of numbers.\n\n"
        "The narrator remarks that, for his friend, no problem is merely a problem: it is a door to a story, a proverb or a lesson about life.",
        "Los desafíos se multiplican. Unos herederos pelean por jarras de vino que no pueden abrirse ni trasvasarse; un mercader quiere saber cuántos números pueden escribirse usando solo cuatro cuatros. Beremiz lo resuelve todo con calma, y cada solución se convierte en charla sobre la historia de los números.\n\n"
        "El narrador observa que, para su amigo, ningún problema es solo un problema: es una puerta hacia una historia, un proverbio o una lección sobre la vida."),
     "desafio": "jarras", "desafio2": "quatro"},
    {"id": "aluna", "lugar": T("Casa do xeque Iezid", "Sheikh Iezid's house", "Casa del jeque Iezid"),
     "titulo": T("A aluna invisível", "The invisible pupil", "La alumna invisible"),
     "texto": T(
        "O xeque Iezid pede a Beremiz que ensine matemática à sua filha, Telassim: um horóscopo previra que ela sofreria grandes desgostos se não estudasse a ciência dos números. Pelos costumes da casa, porém, o professor não pode vê-la — ela assiste às aulas atrás de uma cortina.\n\n"
        "Nas lições, Beremiz fala da origem da geometria nas cheias do Nilo, de Pitágoras e de Euclides, da beleza das formas e dos números. Pouco a pouco, a aluna que ele nunca viu se torna a pessoa que mais importa para ele.",
        "Sheikh Iezid asks Beremiz to teach mathematics to his daughter, Telassim: a horoscope had foretold that she would suffer great sorrows unless she studied the science of numbers. By the customs of the house, however, the teacher may not see her: she attends the lessons behind a curtain.\n\n"
        "In the lessons Beremiz speaks of the origin of geometry in the floods of the Nile, of Pythagoras and Euclid, of the beauty of shapes and numbers. Little by little the pupil he has never seen becomes the person who matters most to him.",
        "El jeque Iezid pide a Beremiz que enseñe matemática a su hija, Telassim: un horóscopo había anunciado que ella sufriría grandes penas si no estudiaba la ciencia de los números. Por las costumbres de la casa, sin embargo, el maestro no puede verla: ella asiste a las clases detrás de una cortina.\n\n"
        "En las lecciones Beremiz habla del origen de la geometría en las crecidas del Nilo, de Pitágoras y de Euclides, de la belleza de las formas y los números. Poco a poco, la alumna a la que nunca ha visto se vuelve la persona que más le importa."),
     "desafio": None},
    {"id": "lenda", "lugar": T("Uma lenda da Índia", "A legend from India", "Una leyenda de la India"),
     "titulo": T("A invenção do xadrez", "The invention of chess", "La invención del ajedrez"),
     "texto": T(
        "Em meio às histórias contadas na corte, Beremiz narra a lenda do jogo de xadrez. Um rei da Índia, Iadava, vivia inconsolável depois de perder o filho numa batalha. O jovem Lahur Sessa inventa para ele um jogo em que um rei, sozinho, nada pode — e em que às vezes é preciso sacrificar uma peça para salvar as outras.\n\n"
        "Consolado, o rei oferece ao inventor o que ele quiser. Sessa pede apenas trigo: um grão na primeira casa do tabuleiro, dois na segunda, quatro na terceira, e assim por diante, dobrando até a sexagésima quarta. A corte ri da modéstia do pedido, até que os calculistas fazem a conta.",
        "Among the tales told at court, Beremiz recounts the legend of the game of chess. A king of India, Iadava, was inconsolable after losing his son in battle. The young Lahur Sessa invents for him a game in which a king alone can do nothing, and in which sometimes a piece must be sacrificed to save the others.\n\n"
        "Comforted, the king offers the inventor whatever he wishes. Sessa asks only for wheat: one grain on the first square of the board, two on the second, four on the third, and so on, doubling up to the sixty-fourth. The court laughs at the modest request, until the calculators do the sum.",
        "Entre las historias contadas en la corte, Beremiz narra la leyenda del ajedrez. Un rey de la India, Iadava, vivía desconsolado tras perder a su hijo en una batalla. El joven Lahur Sessa inventa para él un juego en el que un rey, solo, nada puede, y en el que a veces hay que sacrificar una pieza para salvar las demás.\n\n"
        "Consolado, el rey ofrece al inventor lo que desee. Sessa pide solo trigo: un grano en la primera casilla del tablero, dos en la segunda, cuatro en la tercera, y así, duplicando hasta la sexagésima cuarta. La corte se ríe de la modestia del pedido, hasta que los calculistas hacen la cuenta."),
     "desafio": "xadrez"},
    {"id": "familias", "lugar": T("Entre sábios", "Among scholars", "Entre sabios"),
     "titulo": T("Números que têm amigos", "Numbers that have friends", "Números que tienen amigos"),
     "texto": T(
        "Em outras conversas, Beremiz mostra que os números têm temperamento: há números perfeitos, iguais à soma das próprias partes; há pares de números amigos, em que cada um é a soma das partes do outro; há quadrados mágicos, em que todas as linhas, colunas e diagonais somam o mesmo.\n\n"
        "Para ele, essas curiosidades são uma forma de poesia. Os ouvintes, que chegaram desconfiados, saem com a sensação de que os números escondem segredos que só a paciência revela.",
        "In other conversations Beremiz shows that numbers have temperaments: there are perfect numbers, equal to the sum of their own parts; there are pairs of amicable numbers, each the sum of the other's parts; there are magic squares, whose rows, columns and diagonals all add up to the same.\n\n"
        "For him these curiosities are a kind of poetry. His listeners, who arrived suspicious, leave feeling that numbers hide secrets only patience reveals.",
        "En otras conversaciones Beremiz muestra que los números tienen temperamento: hay números perfectos, iguales a la suma de sus propias partes; hay parejas de números amigos, en las que cada uno es la suma de las partes del otro; hay cuadrados mágicos, cuyas filas, columnas y diagonales suman lo mismo.\n\n"
        "Para él, estas curiosidades son una forma de poesía. Los oyentes, que llegaron desconfiados, se van con la sensación de que los números esconden secretos que solo la paciencia revela."),
     "desafio": "amigos", "desafio2": "quadrado"},
    {"id": "sabios", "lugar": T("Palácio do califa", "The caliph's palace", "Palacio del califa"),
     "titulo": T("A prova dos sete sábios", "The test of the seven sages", "La prueba de los siete sabios"),
     "texto": T(
        "A fama do Homem que Calculava chega ao califa Al-Motacém, que decide pô-lo à prova diante da corte. Sete sábios se revezam em perguntas sobre números, geometria, astronomia e filosofia, e Beremiz responde a cada um com saber e cortesia.\n\n"
        "O último desafio é um enigma de lógica: cinco jovens de rosto velado, umas que sempre dizem a verdade e outras que sempre mentem, e a cor dos olhos de cada uma como pista. Não há conta a fazer — só raciocínio. Beremiz vence e, como prêmio, pede ao califa a mão de Telassim.",
        "The fame of the Man Who Counted reaches the caliph Al-Motacém, who decides to test him before the court. Seven sages take turns asking about numbers, geometry, astronomy and philosophy, and Beremiz answers each with knowledge and courtesy.\n\n"
        "The last challenge is a logic puzzle: five veiled maidens, some who always tell the truth and others who always lie, with the colour of each one's eyes as the clue. There is no sum to do, only reasoning. Beremiz wins and, as his reward, asks the caliph for Telassim's hand.",
        "La fama del Hombre que Calculaba llega al califa Al-Motacém, que decide ponerlo a prueba ante la corte. Siete sabios se turnan con preguntas sobre números, geometría, astronomía y filosofía, y Beremiz responde a cada uno con saber y cortesía.\n\n"
        "El último desafío es un enigma de lógica: cinco jóvenes con el rostro velado, unas que siempre dicen la verdad y otras que siempre mienten, y el color de los ojos de cada una como pista. No hay cuenta que hacer, solo razonamiento. Beremiz vence y, como premio, pide al califa la mano de Telassim."),
     "desafio": "veus"},
    {"id": "tesouro", "lugar": T("Rumo a Constantinopla", "Bound for Constantinople", "Rumbo a Constantinopla"),
     "titulo": T("O maior tesouro", "The greatest treasure", "El mayor tesoro"),
     "texto": T(
        "Beremiz recusa riquezas e cargos. Casa-se com Telassim, que é cristã, e aceita converter-se — com uma condição bem-humorada: ser batizado por um bispo que conheça a geometria de Euclides. O casal parte para Constantinopla, e o narrador os acompanha.\n\n"
        "O final foge ao conto de fadas comum: a felicidade do herói não está no ouro nem no poder, mas numa vida simples, sensata e em paz, ao lado de quem ele ama. Fé e razão, que pareciam caminhos separados, terminam a história lado a lado.",
        "Beremiz turns down riches and office. He marries Telassim, who is a Christian, and agrees to convert, on one good-humoured condition: that he be baptised by a bishop who knows Euclid's geometry. The couple leave for Constantinople, and the narrator goes with them.\n\n"
        "The ending escapes the usual fairy tale: the hero's happiness lies not in gold or power, but in a simple, sensible and peaceful life beside the person he loves. Faith and reason, which seemed separate roads, end the story side by side.",
        "Beremiz rechaza riquezas y cargos. Se casa con Telassim, que es cristiana, y acepta convertirse, con una condición llena de humor: ser bautizado por un obispo que conozca la geometría de Euclides. La pareja parte hacia Constantinopla y el narrador los acompaña.\n\n"
        "El final escapa del cuento de hadas habitual: la felicidad del héroe no está en el oro ni en el poder, sino en una vida sencilla, sensata y en paz, junto a quien ama. Fe y razón, que parecían caminos separados, terminan la historia lado a lado."),
     "desafio": None},
]

DESAFIOS = [
    {"id": "camelos", "estacao": "heranca",
     "titulo": T("Os 35 camelos", "The 35 camels", "Los 35 camellos"),
     "resumo": T("Metade, um terço e um nono de um rebanho que não se deixa dividir.", "Half, a third and a ninth of a herd that will not divide.", "Mitad, tercio y noveno de un rebaño que no se deja dividir."),
     "enunciado": T(
        "Um pai deixou 35 camelos para três filhos: 1/2 para o mais velho, 1/3 para o do meio e 1/9 para o caçula. Como dividir sem cortar nenhum animal e sem que ninguém saia prejudicado? Experimente fazer a partilha com e sem o camelo de Beremiz.",
        "A father left 35 camels to three sons: 1/2 to the eldest, 1/3 to the middle one and 1/9 to the youngest. How can they be shared without cutting up any animal and without anyone losing out? Try the division with and without Beremiz's camel.",
        "Un padre dejó 35 camellos a tres hijos: 1/2 para el mayor, 1/3 para el mediano y 1/9 para el menor. ¿Cómo repartirlos sin cortar ningún animal y sin que nadie salga perjudicado? Prueba el reparto con y sin el camello de Beremiz."),
     "dica": T("Some as frações: 1/2 + 1/3 + 1/9. Dá o rebanho inteiro?", "Add the fractions: 1/2 + 1/3 + 1/9. Does it make the whole herd?", "Suma las fracciones: 1/2 + 1/3 + 1/9. ¿Da el rebaño entero?"),
     "solucao": T(
        "Com 36 camelos: o mais velho recebe 18 (em vez de 17,5), o do meio 12 (em vez de 11,67) e o caçula 4 (em vez de 3,89). Todos ganham. A soma é 34, e sobram 2: um volta ao narrador, o outro fica com Beremiz.",
        "With 36 camels: the eldest gets 18 (instead of 17.5), the middle one 12 (instead of 11.67) and the youngest 4 (instead of 3.89). Everyone gains. That totals 34, leaving 2: one goes back to the narrator, the other stays with Beremiz.",
        "Con 36 camellos: el mayor recibe 18 (en lugar de 17,5), el mediano 12 (en lugar de 11,67) y el menor 4 (en lugar de 3,89). Todos ganan. Suman 34 y sobran 2: uno vuelve al narrador y el otro queda para Beremiz."),
     "licao": T(
        "O segredo está no testamento: 1/2 + 1/3 + 1/9 = 17/18. O pai nunca distribuiu o rebanho inteiro — sobrava 1/18 dele. Com 36 animais, esse 1/18 vale exatamente 2 camelos, e por isso a conta fecha. É uma lição sobre frações e sobre ler com atenção o que se pede.",
        "The secret is in the will: 1/2 + 1/3 + 1/9 = 17/18. The father never gave away the whole herd: 1/18 of it was left over. With 36 animals that 1/18 is exactly 2 camels, which is why the sum works. It is a lesson about fractions, and about reading carefully what is being asked.",
        "El secreto está en el testamento: 1/2 + 1/3 + 1/9 = 17/18. El padre nunca repartió el rebaño entero: sobraba 1/18. Con 36 animales ese 1/18 vale exactamente 2 camellos, y por eso la cuenta cierra. Es una lección sobre fracciones y sobre leer con atención lo que se pide.")},
    {"id": "paes", "estacao": "paes",
     "titulo": T("Os oito pães", "The eight loaves", "Los ocho panes"),
     "resumo": T("Cinco pães, três pães, oito moedas: qual é a partilha justa?", "Five loaves, three loaves, eight coins: what is the fair share?", "Cinco panes, tres panes, ocho monedas: ¿cuál es el reparto justo?"),
     "enunciado": T(
        "Beremiz tinha 5 pães e o narrador, 3. Os dois dividiram tudo igualmente com um viajante faminto: cada um dos três comeu a mesma quantidade. O viajante pagou 8 moedas. Quanto cabe a cada um?",
        "Beremiz had 5 loaves and the narrator 3. They shared everything equally with a starving traveller: each of the three ate the same amount. The traveller paid 8 coins. How much is owed to each?",
        "Beremiz tenía 5 panes y el narrador, 3. Repartieron todo por igual con un viajero hambriento: cada uno de los tres comió lo mismo. El viajero pagó 8 monedas. ¿Cuánto corresponde a cada uno?"),
     "dica": T("Corte cada pão em três. Quantos pedaços cada um comeu? Quantos cada um deu ao viajante?", "Cut each loaf into three. How many pieces did each eat? How many did each give the traveller?", "Corta cada pan en tres. ¿Cuántos trozos comió cada uno? ¿Cuántos dio cada uno al viajero?"),
     "solucao": T(
        "8 pães = 24 terços; cada um comeu 8. Beremiz tinha 15 terços, comeu 8 e deu 7. O narrador tinha 9, comeu 8 e deu 1. O viajante recebeu 8 terços e pagou 8 moedas: uma por terço. Logo, 7 moedas para Beremiz e 1 para o narrador.",
        "8 loaves = 24 thirds; each ate 8. Beremiz had 15 thirds, ate 8 and gave 7. The narrator had 9, ate 8 and gave 1. The traveller received 8 thirds and paid 8 coins: one per third. So 7 coins for Beremiz and 1 for the narrator.",
        "8 panes = 24 tercios; cada uno comió 8. Beremiz tenía 15 tercios, comió 8 y dio 7. El narrador tenía 9, comió 8 y dio 1. El viajero recibió 8 tercios y pagó 8 monedas: una por tercio. Así, 7 monedas para Beremiz y 1 para el narrador."),
     "licao": T(
        "A intuição sugere 5 e 3, proporcional ao que cada um tinha. Mas o pagamento é pelo que foi dado, não pelo que se possuía. Trocar de unidade (do pão para o terço) torna visível o que estava escondido.",
        "Intuition suggests 5 and 3, in proportion to what each had. But the payment is for what was given, not for what was owned. Changing the unit (from loaf to third) makes visible what was hidden.",
        "La intuición sugiere 5 y 3, en proporción a lo que cada uno tenía. Pero el pago es por lo que se dio, no por lo que se poseía. Cambiar de unidad (del pan al tercio) hace visible lo que estaba oculto.")},
    {"id": "jarras", "estacao": "corte",
     "titulo": T("As 21 jarras", "The 21 jars", "Las 21 jarras"),
     "resumo": T("Sete cheias, sete pela metade, sete vazias — e nada pode ser despejado.", "Seven full, seven half-full, seven empty, and nothing may be poured.", "Siete llenas, siete a medias, siete vacías, y nada puede trasvasarse."),
     "enunciado": T(
        "Três herdeiros recebem 21 jarras: 7 cheias de vinho, 7 pela metade e 7 vazias. Cada um deve ficar com a mesma quantidade de vinho e o mesmo número de jarras, sem abrir nem passar vinho de uma jarra para outra. Distribua as jarras.",
        "Three heirs receive 21 jars: 7 full of wine, 7 half-full and 7 empty. Each must get the same amount of wine and the same number of jars, without opening any jar or pouring wine between them. Distribute the jars.",
        "Tres herederos reciben 21 jarras: 7 llenas de vino, 7 a medias y 7 vacías. Cada uno debe quedarse con la misma cantidad de vino y el mismo número de jarras, sin abrir ni pasar vino de una jarra a otra. Reparte las jarras."),
     "dica": T("Há 10,5 jarras de vinho no total: 3,5 para cada um, em 7 jarras cada. Duas meias valem uma cheia.", "There are 10.5 jars' worth of wine in total: 3.5 each, in 7 jars each. Two halves equal one full.", "Hay 10,5 jarras de vino en total: 3,5 para cada uno, en 7 jarras cada uno. Dos medias valen una llena."),
     "solucao": T(
        "Uma solução: o primeiro recebe 3 cheias, 1 meia e 3 vazias; o segundo e o terceiro, 2 cheias, 3 meias e 2 vazias cada. Há outra: 3-1-3, 3-1-3 e 1-5-1. Em todas, cada um tem 7 jarras e 3,5 jarras de vinho.",
        "One solution: the first gets 3 full, 1 half and 3 empty; the second and third get 2 full, 3 half and 2 empty each. Another works too: 3-1-3, 3-1-3 and 1-5-1. In every case each has 7 jars and 3.5 jars' worth of wine.",
        "Una solución: el primero recibe 3 llenas, 1 media y 3 vacías; el segundo y el tercero, 2 llenas, 3 medias y 2 vacías cada uno. Hay otra: 3-1-3, 3-1-3 y 1-5-1. En todas, cada uno tiene 7 jarras y 3,5 jarras de vino."),
     "licao": T(
        "É um sistema de equações com números inteiros: cheias + meias + vazias = 7 e cheias + meia/2 = 3,5 para cada herdeiro. Disso sai que cheias = vazias para cada um, e o número de meias é sempre ímpar. Equações desse tipo, com soluções inteiras, são chamadas diofantinas.",
        "It is a system of equations in whole numbers: full + half + empty = 7 and full + half/2 = 3.5 for each heir. It follows that full = empty for each person, and the number of halves is always odd. Equations like these, with whole-number solutions, are called Diophantine.",
        "Es un sistema de ecuaciones con números enteros: llenas + medias + vacías = 7 y llenas + medias/2 = 3,5 para cada heredero. De ahí sale que llenas = vacías para cada uno, y el número de medias siempre es impar. Las ecuaciones de este tipo, con soluciones enteras, se llaman diofánticas.")},
    {"id": "quatro", "estacao": "corte",
     "titulo": T("Os quatro quatros", "The four fours", "Los cuatro cuatros"),
     "resumo": T("Quantos números cabem em apenas quatro algarismos 4?", "How many numbers fit into just four 4s?", "¿Cuántos números caben en solo cuatro cuatros?"),
     "enunciado": T(
        "Escreva os números de 0 a 20 usando exatamente quatro algarismos 4 e as operações que quiser. Exemplos: 44 − 44 = 0; 4 ÷ 4 + 4 ÷ 4 = 2. Digite sua expressão e registre os alvos alcançados.",
        "Write the numbers from 0 to 20 using exactly four 4s and any operations you like. Examples: 44 − 44 = 0; 4 ÷ 4 + 4 ÷ 4 = 2. Type your expression and record the targets you reach.",
        "Escribe los números del 0 al 20 usando exactamente cuatro cuatros y las operaciones que quieras. Ejemplos: 44 − 44 = 0; 4 ÷ 4 + 4 ÷ 4 = 2. Escribe tu expresión y registra los objetivos alcanzados."),
     "dica": T("√4 = 2 e 4! = 24 ajudam muito. E 44 ÷ 4 = 11.", "√4 = 2 and 4! = 24 help a lot. And 44 ÷ 4 = 11.", "√4 = 2 y 4! = 24 ayudan mucho. Y 44 ÷ 4 = 11."),
     "solucao": T(
        "Algumas: 1 = 44÷44 · 3 = (4+4+4)÷4 · 4 = 4+(4−4)×4 · 5 = (4×4+4)÷4 · 6 = 4+(4+4)÷4 · 7 = 44÷4−4 · 8 = 4+4+4−4 · 9 = 4+4+4÷4 · 10 = (44−4)÷4 · 12 = (44+4)÷4 · 16 = 4+4+4+4 · 20 = (4+4÷4)×4.",
        "Some: 1 = 44÷44 · 3 = (4+4+4)÷4 · 4 = 4+(4−4)×4 · 5 = (4×4+4)÷4 · 6 = 4+(4+4)÷4 · 7 = 44÷4−4 · 8 = 4+4+4−4 · 9 = 4+4+4÷4 · 10 = (44−4)÷4 · 12 = (44+4)÷4 · 16 = 4+4+4+4 · 20 = (4+4÷4)×4.",
        "Algunas: 1 = 44÷44 · 3 = (4+4+4)÷4 · 4 = 4+(4−4)×4 · 5 = (4×4+4)÷4 · 6 = 4+(4+4)÷4 · 7 = 44÷4−4 · 8 = 4+4+4−4 · 9 = 4+4+4÷4 · 10 = (44−4)÷4 · 12 = (44+4)÷4 · 16 = 4+4+4+4 · 20 = (4+4÷4)×4."),
     "licao": T(
        "O jogo treina a ordem das operações e o uso de parênteses, e mostra como poucos símbolos geram muitos números. Com raiz, fatorial e potência, dá para ir muito além de 20.",
        "The game trains the order of operations and the use of brackets, and shows how a few symbols generate many numbers. With roots, factorials and powers you can go far beyond 20.",
        "El juego entrena el orden de las operaciones y el uso de paréntesis, y muestra cómo pocos símbolos generan muchos números. Con raíz, factorial y potencia se puede ir mucho más allá de 20.")},
    {"id": "xadrez", "estacao": "lenda",
     "titulo": T("O trigo do tabuleiro", "The wheat on the board", "El trigo del tablero"),
     "resumo": T("Um grão, dois, quatro… até a 64ª casa.", "One grain, two, four… up to the 64th square.", "Un grano, dos, cuatro… hasta la casilla 64."),
     "enunciado": T(
        "Sessa pediu 1 grão de trigo na primeira casa, 2 na segunda, 4 na terceira, dobrando a cada casa até a 64ª. Antes de tocar no tabuleiro, arrisque: daria para encher um celeiro? Uma cidade? Toque nas casas para ver a quantidade.",
        "Sessa asked for 1 grain of wheat on the first square, 2 on the second, 4 on the third, doubling each time up to the 64th. Before touching the board, guess: would it fill a barn? A city? Tap the squares to see the amount.",
        "Sessa pidió 1 grano de trigo en la primera casilla, 2 en la segunda, 4 en la tercera, duplicando hasta la 64. Antes de tocar el tablero, adivina: ¿llenaría un granero? ¿Una ciudad? Toca las casillas para ver la cantidad."),
     "dica": T("Cada casa tem um grão a mais do que todas as anteriores somadas.", "Each square holds one grain more than all the previous ones put together.", "Cada casilla tiene un grano más que todas las anteriores juntas."),
     "solucao": T(
        "O total é 2⁶⁴ − 1 = 18.446.744.073.709.551.615 grãos — perto de 900 bilhões de toneladas, mais de mil vezes a colheita mundial de trigo de um ano. Nenhum reino poderia pagar.",
        "The total is 2⁶⁴ − 1 = 18,446,744,073,709,551,615 grains: close to 900 billion tonnes, more than a thousand times the world's yearly wheat harvest. No kingdom could pay it.",
        "El total es 2⁶⁴ − 1 = 18.446.744.073.709.551.615 granos: cerca de 900 mil millones de toneladas, más de mil veces la cosecha mundial de trigo de un año. Ningún reino podría pagarlo."),
     "licao": T(
        "É o crescimento exponencial: dobrar parece pouco no começo e se torna incontrolável depois. Na casa 10 há 512 grãos; na 32, mais de 2 bilhões; na 64, mais de 9 quintilhões.",
        "This is exponential growth: doubling seems small at first and becomes uncontrollable later. Square 10 holds 512 grains; square 32, over 2 billion; square 64, over 9 quintillion.",
        "Es el crecimiento exponencial: duplicar parece poco al principio y se vuelve incontrolable después. En la casilla 10 hay 512 granos; en la 32, más de 2 mil millones; en la 64, más de 9 trillones.")},
    {"id": "amigos", "estacao": "familias",
     "titulo": T("Números amigos", "Amicable numbers", "Números amigos"),
     "resumo": T("220 e 284: cada um é a soma das partes do outro.", "220 and 284: each is the sum of the other's parts.", "220 y 284: cada uno es la suma de las partes del otro."),
     "enunciado": T(
        "Os divisores próprios de 220 (todos menos ele mesmo) somam 284; os de 284 somam 220. Por isso são chamados números amigos. Digite um número e descubra se ele tem um amigo.",
        "The proper divisors of 220 (all except itself) add up to 284; those of 284 add up to 220. That is why they are called amicable numbers. Type a number and find out whether it has a friend.",
        "Los divisores propios de 220 (todos menos él mismo) suman 284; los de 284 suman 220. Por eso se llaman números amigos. Escribe un número y descubre si tiene un amigo."),
     "dica": T("Experimente 1184, 2620, 5020 — e 6, 28, 496.", "Try 1184, 2620, 5020, and 6, 28, 496.", "Prueba 1184, 2620, 5020, y 6, 28, 496."),
     "solucao": T(
        "Pares amigos: (220, 284), (1184, 1210), (2620, 2924), (5020, 5564), (6232, 6368). Números perfeitos, iguais à soma dos próprios divisores: 6, 28, 496, 8128.",
        "Amicable pairs: (220, 284), (1184, 1210), (2620, 2924), (5020, 5564), (6232, 6368). Perfect numbers, equal to the sum of their own divisors: 6, 28, 496, 8128.",
        "Parejas de amigos: (220, 284), (1184, 1210), (2620, 2924), (5020, 5564), (6232, 6368). Números perfectos, iguales a la suma de sus propios divisores: 6, 28, 496, 8128."),
     "licao": T(
        "Os pitagóricos já conheciam 220 e 284. No século IX, em Bagdá, Thabit ibn Qurra descobriu uma regra para gerar novos pares — um exemplo de como os sábios árabes ampliaram a herança grega.",
        "The Pythagoreans already knew 220 and 284. In the 9th century, in Baghdad, Thabit ibn Qurra found a rule for generating new pairs: an example of how Arab scholars extended the Greek heritage.",
        "Los pitagóricos ya conocían 220 y 284. En el siglo IX, en Bagdad, Thabit ibn Qurra descubrió una regla para generar nuevas parejas: un ejemplo de cómo los sabios árabes ampliaron la herencia griega.")},
    {"id": "quadrado", "estacao": "familias",
     "titulo": T("O quadrado mágico", "The magic square", "El cuadrado mágico"),
     "resumo": T("Nove números, oito somas iguais.", "Nine numbers, eight equal sums.", "Nueve números, ocho sumas iguales."),
     "enunciado": T(
        "Coloque os números de 1 a 9 nas casas de um quadrado 3×3, sem repetir, de modo que cada linha, cada coluna e as duas diagonais somem o mesmo valor.",
        "Place the numbers 1 to 9 in the cells of a 3×3 square, without repeating, so that every row, every column and both diagonals add up to the same value.",
        "Coloca los números del 1 al 9 en las casillas de un cuadrado de 3×3, sin repetir, de modo que cada fila, cada columna y las dos diagonales sumen lo mismo."),
     "dica": T("1 + 2 + … + 9 = 45, dividido em 3 linhas: cada soma deve ser 15. O 5 vai no centro.", "1 + 2 + … + 9 = 45, split over 3 rows: each sum must be 15. The 5 goes in the centre.", "1 + 2 + … + 9 = 45, repartido en 3 filas: cada suma debe ser 15. El 5 va en el centro."),
     "solucao": T("Uma solução: 2 7 6 / 9 5 1 / 4 3 8. As outras sete são rotações e reflexões dela.", "One solution: 2 7 6 / 9 5 1 / 4 3 8. The other seven are rotations and reflections of it.", "Una solución: 2 7 6 / 9 5 1 / 4 3 8. Las otras siete son rotaciones y reflexiones de ella."),
     "licao": T(
        "Esse quadrado, conhecido na China como Lo Shu, circulou por toda a Ásia e foi muito estudado por matemáticos árabes, que construíram quadrados mágicos de ordens cada vez maiores e os usavam também como talismãs.",
        "This square, known in China as the Lo Shu, travelled across Asia and was studied closely by Arab mathematicians, who built magic squares of ever larger orders and also used them as talismans.",
        "Este cuadrado, conocido en China como Lo Shu, recorrió toda Asia y fue muy estudiado por matemáticos árabes, que construyeron cuadrados mágicos de órdenes cada vez mayores y también los usaban como talismanes.")},
    {"id": "veus", "estacao": "sabios",
     "titulo": T("Os cinco véus", "The five veils", "Los cinco velos"),
     "resumo": T("Quem mente, quem diz a verdade — e de que cor são os olhos?", "Who lies, who tells the truth, and what colour are their eyes?", "Quién miente, quién dice la verdad, ¿y de qué color son sus ojos?"),
     "enunciado": T(
        "Variação do enigma final, criada para este app. Cinco jovens de rosto velado: duas têm olhos azuis e sempre mentem; três têm olhos negros e sempre dizem a verdade.\n\n"
        "1ª — perguntada sobre a cor dos próprios olhos, responde numa língua que ninguém entende.\n"
        "2ª — diz: «Ela respondeu que tem olhos azuis.»\n"
        "3ª — diz: «A primeira tem olhos negros e a segunda, azuis.»\n"
        "4ª — perguntada se a terceira diz a verdade, responde: «Não.»\n\n"
        "Descubra a cor dos olhos das cinco.",
        "A variation on the final riddle, created for this app. Five veiled maidens: two have blue eyes and always lie; three have black eyes and always tell the truth.\n\n"
        "1st: asked the colour of her own eyes, she answers in a language nobody understands.\n"
        "2nd: says, “She answered that her eyes are blue.”\n"
        "3rd: says, “The first has black eyes and the second, blue.”\n"
        "4th: asked whether the third tells the truth, answers, “No.”\n\n"
        "Find the eye colour of all five.",
        "Variación del enigma final, creada para esta app. Cinco jóvenes con el rostro velado: dos tienen ojos azules y siempre mienten; tres tienen ojos negros y siempre dicen la verdad.\n\n"
        "1.ª: preguntada por el color de sus ojos, responde en una lengua que nadie entiende.\n"
        "2.ª: dice: «Ella respondió que tiene ojos azules».\n"
        "3.ª: dice: «La primera tiene ojos negros y la segunda, azules».\n"
        "4.ª: preguntada si la tercera dice la verdad, responde: «No».\n\n"
        "Descubre el color de ojos de las cinco."),
     "dica": T("O que qualquer uma delas responderia à pergunta «de que cor são seus olhos»?", "What would any of them answer to the question “what colour are your eyes”?", "¿Qué respondería cualquiera de ellas a la pregunta «de qué color son tus ojos»?"),
     "solucao": T(
        "Quem tem olhos negros diz «negros» (verdade); quem tem olhos azuis também diz «negros» (mentira). Logo a 1ª nunca disse «azuis»: a 2ª mentiu e tem olhos azuis. Se a 3ª mentisse, a 1ª também teria olhos azuis, e seriam três azuis — impossível. Então a 3ª diz a verdade: 1ª e 3ª negros. A 4ª negou uma verdade, logo mente: azuis. Sobra a 5ª: negros. Resposta: negro, azul, negro, azul, negro.",
        "A black-eyed maiden says “black” (truth); a blue-eyed one also says “black” (a lie). So the 1st never said “blue”: the 2nd lied and has blue eyes. If the 3rd were lying, the 1st would also have blue eyes, making three blues, which is impossible. So the 3rd tells the truth: 1st and 3rd black. The 4th denied a truth, so she lies: blue. That leaves the 5th: black. Answer: black, blue, black, blue, black.",
        "Quien tiene ojos negros dice «negros» (verdad); quien tiene ojos azules también dice «negros» (mentira). Así que la 1.ª nunca dijo «azules»: la 2.ª mintió y tiene ojos azules. Si la 3.ª mintiera, la 1.ª también tendría ojos azules y serían tres azules, imposible. Entonces la 3.ª dice la verdad: 1.ª y 3.ª negros. La 4.ª negó una verdad, luego miente: azules. Queda la 5.ª: negros. Respuesta: negro, azul, negro, azul, negro."),
     "licao": T(
        "É lógica proposicional: cada fala vira uma afirmação verdadeira ou falsa conforme quem a diz. A chave é perceber uma pergunta cuja resposta não depende de quem responde — e usar a contagem (só dois pares de olhos azuis) para eliminar hipóteses.",
        "This is propositional logic: each statement becomes true or false depending on who says it. The key is spotting a question whose answer does not depend on who answers, and using the count (only two pairs of blue eyes) to rule out cases.",
        "Es lógica proposicional: cada frase se vuelve verdadera o falsa según quién la dice. La clave es notar una pregunta cuya respuesta no depende de quién responde, y usar el recuento (solo dos pares de ojos azules) para descartar hipótesis.")},
]

PERSONAGENS = [
    {"id": "beremiz", "nome": T("Beremiz Samir", "Beremiz Samir", "Beremiz Samir"),
     "papel": T("O Homem que Calculava", "The Man Who Counted", "El hombre que calculaba"),
     "texto": T(
        "Jovem pastor persa que aprendeu a contar vigiando rebanhos. Resolve os problemas por intuição e dedução, sem escola formal, e trata cada conta como questão de justiça. Modesto, cortês e religioso, prefere a sabedoria à riqueza.",
        "A young Persian shepherd who learned to count while watching flocks. He solves problems by intuition and deduction, with no formal schooling, and treats every sum as a question of justice. Modest, courteous and devout, he prefers wisdom to wealth.",
        "Joven pastor persa que aprendió a contar vigilando rebaños. Resuelve los problemas por intuición y deducción, sin escuela formal, y trata cada cuenta como una cuestión de justicia. Modesto, cortés y religioso, prefiere la sabiduría a la riqueza.")},
    {"id": "hank", "nome": T("Hank Tade-Maiá", "Hank Tade-Maiá", "Hank Tade-Maiá"),
     "papel": T("O narrador", "The narrator", "El narrador"),
     "texto": T(
        "Morador de Bagdá que encontra Beremiz por acaso e o leva à capital. Conta a história em primeira pessoa sem ser o protagonista — um narrador testemunha. Torna-se amigo fiel, escriba na corte e companheiro até o fim.",
        "A man of Baghdad who meets Beremiz by chance and brings him to the capital. He tells the story in the first person without being its hero: a witness narrator. He becomes a loyal friend, a scribe at court and a companion to the end.",
        "Vecino de Bagdad que encuentra a Beremiz por azar y lo lleva a la capital. Cuenta la historia en primera persona sin ser el protagonista: un narrador testigo. Se vuelve amigo fiel, escriba en la corte y compañero hasta el final.")},
    {"id": "telassim", "nome": T("Telassim", "Telassim", "Telassim"),
     "papel": T("A aluna invisível", "The invisible pupil", "La alumna invisible"),
     "texto": T(
        "Filha do xeque Iezid. Estuda matemática com Beremiz sem que ele possa vê-la, atrás de uma cortina. É cristã, e o casamento dos dois no fim do livro reforça o tema da convivência entre crenças diferentes.",
        "Daughter of Sheikh Iezid. She studies mathematics with Beremiz from behind a curtain, unseen by him. She is a Christian, and their marriage at the end of the book underlines the theme of different faiths living together.",
        "Hija del jeque Iezid. Estudia matemática con Beremiz sin que él pueda verla, detrás de una cortina. Es cristiana, y la boda de ambos al final del libro refuerza el tema de la convivencia entre creencias distintas.")},
    {"id": "iezid", "nome": T("Xeque Iezid", "Sheikh Iezid", "Jeque Iezid"),
     "papel": T("Pai de Telassim", "Telassim's father", "Padre de Telassim"),
     "texto": T(
        "Nobre de Bagdá, poeta e homem culto. Movido por uma previsão astrológica, contrata Beremiz como professor da filha e se torna um de seus protetores.",
        "A nobleman of Baghdad, poet and man of culture. Prompted by an astrological prediction, he hires Beremiz as his daughter's teacher and becomes one of his protectors.",
        "Noble de Bagdad, poeta y hombre culto. Movido por una predicción astrológica, contrata a Beremiz como maestro de su hija y se convierte en uno de sus protectores.")},
    {"id": "maluf", "nome": T("Grão-vizir Maluf", "Grand vizier Maluf", "Gran visir Maluf"),
     "papel": T("O primeiro patrono", "The first patron", "El primer protector"),
     "texto": T(
        "Ministro do califa que, impressionado com Beremiz, o contrata como secretário e abre para ele as portas da corte.",
        "The caliph's minister who, impressed by Beremiz, hires him as secretary and opens the doors of the court to him.",
        "Ministro del califa que, impresionado con Beremiz, lo contrata como secretario y le abre las puertas de la corte.")},
    {"id": "califa", "nome": T("Califa Al-Motacém", "Caliph Al-Motacém", "Califa Al-Motacém"),
     "papel": T("O soberano", "The sovereign", "El soberano"),
     "texto": T(
        "Governante de Bagdá. Convoca a prova dos sete sábios e, diante da vitória de Beremiz, concede o que ele pede. O nome evoca o califa abássida al-Mu'tasim, do século IX.",
        "Ruler of Baghdad. He summons the test of the seven sages and, after Beremiz's victory, grants what he asks. The name recalls the 9th-century Abbasid caliph al-Mu'tasim.",
        "Gobernante de Bagdad. Convoca la prueba de los siete sabios y, ante la victoria de Beremiz, concede lo que pide. El nombre evoca al califa abasí al-Mu'tasim, del siglo IX.")},
    {"id": "sessa", "nome": T("Lahur Sessa e o rei Iadava", "Lahur Sessa and King Iadava", "Lahur Sessa y el rey Iadava"),
     "papel": T("Personagens de uma lenda", "Characters in a legend", "Personajes de una leyenda"),
     "texto": T(
        "Figuras da lenda do xadrez contada dentro do livro: o rei em luto e o jovem inventor que pede trigo em progressão dobrada. Uma história dentro da história, à maneira das Mil e uma noites.",
        "Figures from the legend of chess told within the book: the grieving king and the young inventor who asks for wheat in a doubling progression. A story within the story, in the manner of the Thousand and One Nights.",
        "Figuras de la leyenda del ajedrez contada dentro del libro: el rey en duelo y el joven inventor que pide trigo en progresión duplicada. Una historia dentro de la historia, a la manera de Las mil y una noches.")},
    {"id": "malba", "nome": T("Malba Tahan", "Malba Tahan", "Malba Tahan"),
     "papel": T("O autor inventado", "The invented author", "El autor inventado"),
     "texto": T(
        "Escritor árabe que nunca existiu. Júlio César de Mello e Souza lhe deu uma biografia completa: nascido em 1885 perto de Meca, estudos no Cairo e em Constantinopla, viagens pelo mundo e morte em 1921 lutando pela liberdade de seu povo. Por anos, muitos leitores acreditaram nele.",
        "An Arab writer who never existed. Júlio César de Mello e Souza gave him a full biography: born in 1885 near Mecca, educated in Cairo and Constantinople, travels around the world and death in 1921 fighting for his people's freedom. For years many readers believed in him.",
        "Escritor árabe que nunca existió. Júlio César de Mello e Souza le dio una biografía completa: nacido en 1885 cerca de La Meca, estudios en El Cairo y Constantinopla, viajes por el mundo y muerte en 1921 luchando por la libertad de su pueblo. Durante años muchos lectores creyeron en él.")},
    {"id": "breno", "nome": T("Breno Alencar Bianco", "Breno Alencar Bianco", "Breno Alencar Bianco"),
     "papel": T("O tradutor inventado", "The invented translator", "El traductor inventado"),
     "texto": T(
        "Segunda máscara do autor: o suposto tradutor que verteu Malba Tahan do árabe para o português. É ele quem assina a introdução, as notas e o apêndice, onde explica os problemas e apresenta os matemáticos citados.",
        "The author's second mask: the supposed translator who rendered Malba Tahan from Arabic into Portuguese. He signs the introduction, the notes and the appendix, where he explains the problems and presents the mathematicians mentioned.",
        "Segunda máscara del autor: el supuesto traductor que vertió a Malba Tahan del árabe al portugués. Él firma la introducción, las notas y el apéndice, donde explica los problemas y presenta a los matemáticos citados.")},
]

LEGADO = [
    {"id": "casa", "titulo": T("A Casa da Sabedoria", "The House of Wisdom", "La Casa de la Sabiduría"),
     "texto": T(
        "No século IX, os califas abássidas fizeram de Bagdá um grande centro de estudos. Na Casa da Sabedoria, sábios traduziram para o árabe obras gregas, persas e indianas — Euclides, Ptolomeu, tratados de astronomia e de cálculo — e escreveram obras novas. Séculos depois, essas traduções chegaram à Europa, sobretudo por Toledo e pela Sicília.",
        "In the 9th century the Abbasid caliphs made Baghdad a great centre of learning. In the House of Wisdom, scholars translated Greek, Persian and Indian works into Arabic (Euclid, Ptolemy, treatises on astronomy and calculation) and wrote new ones. Centuries later these translations reached Europe, above all through Toledo and Sicily.",
        "En el siglo IX los califas abasíes hicieron de Bagdad un gran centro de estudios. En la Casa de la Sabiduría, los sabios tradujeron al árabe obras griegas, persas e indias (Euclides, Ptolomeo, tratados de astronomía y de cálculo) y escribieron obras nuevas. Siglos después, esas traducciones llegaron a Europa, sobre todo por Toledo y Sicilia.")},
    {"id": "khwarizmi", "titulo": T("Al-Khwarizmi e a álgebra", "Al-Khwarizmi and algebra", "Al-Juarismi y el álgebra"),
     "texto": T(
        "Muhammad ibn Musa al-Khwarizmi (c. 780–850), da Casa da Sabedoria, escreveu um livro sobre como resolver equações por «al-jabr» (recompor) e «al-muqabala» (equilibrar). Da primeira palavra vem «álgebra»; do seu nome, latinizado como Algoritmi, vêm «algoritmo» e «algarismo».",
        "Muhammad ibn Musa al-Khwarizmi (c. 780–850), of the House of Wisdom, wrote a book on solving equations by “al-jabr” (restoring) and “al-muqabala” (balancing). The first word gave us “algebra”; his name, Latinised as Algoritmi, gave us “algorithm”.",
        "Muhammad ibn Musa al-Juarismi (c. 780–850), de la Casa de la Sabiduría, escribió un libro sobre cómo resolver ecuaciones por «al-jabr» (recomponer) y «al-muqabala» (equilibrar). De la primera palabra viene «álgebra»; de su nombre, latinizado como Algoritmi, vienen «algoritmo» y «guarismo».")},
    {"id": "algarismos", "titulo": T("Os algarismos indo-arábicos", "Hindu–Arabic numerals", "Las cifras indoarábigas"),
     "texto": T(
        "Os dez algarismos e o sistema posicional — em que o valor de um algarismo depende do lugar que ocupa — nasceram na Índia. Os árabes os adotaram, os aperfeiçoaram e os transmitiram à Europa; por isso os chamamos de arábicos. O zero, «sifr» (vazio) em árabe, deu origem às palavras «cifra» e «zero».",
        "The ten digits and the place-value system, in which a digit's value depends on its position, were born in India. The Arabs adopted, refined and passed them on to Europe, which is why we call them Arabic. Zero, “sifr” (empty) in Arabic, gave rise to the words “cipher” and “zero”.",
        "Las diez cifras y el sistema posicional, en el que el valor de una cifra depende del lugar que ocupa, nacieron en la India. Los árabes las adoptaron, perfeccionaron y transmitieron a Europa; por eso las llamamos arábigas. El cero, «sifr» (vacío) en árabe, dio origen a las palabras «cifra» y «cero».")},
    {"id": "khayyam", "titulo": T("Omar Khayyam", "Omar Khayyam", "Omar Jayam"),
     "texto": T(
        "Poeta e matemático persa (1048–1131), mais famoso no Ocidente pelos versos das Rubaiyat. Na matemática, classificou as equações cúbicas e as resolveu pela interseção de curvas, e trabalhou numa reforma precisa do calendário.",
        "A Persian poet and mathematician (1048–1131), best known in the West for the verses of the Rubaiyat. In mathematics he classified cubic equations and solved them by intersecting curves, and worked on a precise reform of the calendar.",
        "Poeta y matemático persa (1048–1131), más famoso en Occidente por los versos de las Rubaiyat. En matemática clasificó las ecuaciones cúbicas y las resolvió mediante la intersección de curvas, y trabajó en una reforma precisa del calendario.")},
    {"id": "thabit", "titulo": T("Thabit ibn Qurra", "Thabit ibn Qurra", "Thabit ibn Qurra"),
     "texto": T(
        "Tradutor e matemático de Bagdá (826–901). Traduziu Euclides e Arquimedes e encontrou uma regra para gerar pares de números amigos, como 220 e 284 — os mesmos que aparecem nas conversas de Beremiz.",
        "A translator and mathematician of Baghdad (826–901). He translated Euclid and Archimedes and found a rule for generating pairs of amicable numbers, such as 220 and 284, the very ones that come up in Beremiz's conversations.",
        "Traductor y matemático de Bagdad (826–901). Tradujo a Euclides y a Arquímedes y halló una regla para generar parejas de números amigos, como 220 y 284, los mismos que aparecen en las conversaciones de Beremiz.")},
    {"id": "ceu", "titulo": T("Astronomia e o céu", "Astronomy and the sky", "Astronomía y el cielo"),
     "texto": T(
        "Para orientar viagens, marcar as horas de oração e apontar a direção de Meca, astrônomos árabes aperfeiçoaram o astrolábio e a trigonometria. Muitas estrelas ainda têm nomes árabes: Aldebarã, Altair, Betelgeuse, Rigel, Vega.",
        "To guide journeys, mark the hours of prayer and find the direction of Mecca, Arab astronomers perfected the astrolabe and trigonometry. Many stars still bear Arabic names: Aldebaran, Altair, Betelgeuse, Rigel, Vega.",
        "Para orientar los viajes, marcar las horas de oración e indicar la dirección de La Meca, los astrónomos árabes perfeccionaron el astrolabio y la trigonometría. Muchas estrellas aún tienen nombres árabes: Aldebarán, Altair, Betelgeuse, Rigel, Vega.")},
]

PALAVRAS = [
    {"w": T("álgebra", "algebra", "álgebra"), "ar": "al-jabr", "s": T("recompor, restaurar", "restoring, reuniting", "recomponer, restaurar")},
    {"w": T("algoritmo", "algorithm", "algoritmo"), "ar": "al-Khwārizmī", "s": T("o nome do matemático, latinizado como Algoritmi", "the mathematician's name, Latinised as Algoritmi", "el nombre del matemático, latinizado como Algoritmi")},
    {"w": T("algarismo", "—", "guarismo"), "ar": "al-Khwārizmī", "s": T("também vem do nome do matemático", "also from the mathematician's name", "también viene del nombre del matemático")},
    {"w": T("zero, cifra", "zero, cipher", "cero, cifra"), "ar": "ṣifr", "s": T("vazio", "empty", "vacío")},
    {"w": T("açúcar", "sugar", "azúcar"), "ar": "as-sukkar", "s": T("o açúcar", "sugar", "el azúcar")},
    {"w": T("xarope", "syrup", "jarabe"), "ar": "sharāb", "s": T("bebida", "drink", "bebida")},
    {"w": T("armazém", "magazine", "almacén"), "ar": "al-makhzan", "s": T("depósito", "storehouse", "depósito")},
    {"w": T("tarifa", "tariff", "tarifa"), "ar": "taʿrīfa", "s": T("notificação, lista de preços", "notification, list of charges", "notificación, lista de precios")},
    {"w": T("xeque-mate", "checkmate", "jaque mate"), "ar": "shāh māt", "s": T("o rei está indefeso (do persa, pelo árabe)", "the king is helpless (Persian, via Arabic)", "el rey está indefenso (del persa, por el árabe)")},
    {"w": T("xadrez", "—", "ajedrez"), "ar": "ash-shaṭranj", "s": T("o jogo de xadrez", "the game of chess", "el juego de ajedrez")},
    {"w": T("azeite", "—", "aceite"), "ar": "az-zayt", "s": T("o óleo de oliva", "olive oil", "el aceite de oliva")},
    {"w": T("arroz", "—", "arroz"), "ar": "ar-ruzz", "s": T("o arroz", "rice", "el arroz")},
    {"w": T("almofada", "—", "almohada"), "ar": "al-mikhadda", "s": T("travesseiro", "pillow", "almohada")},
    {"w": T("azulejo", "—", "azulejo"), "ar": "az-zulayj", "s": T("pequena pedra polida", "small polished stone", "pequeña piedra pulida")},
    {"w": T("oxalá", "—", "ojalá"), "ar": "law shāʾ Allāh", "s": T("se Deus quiser", "God willing", "si Dios quiere")},
    {"w": T("café", "coffee", "café"), "ar": "qahwa", "s": T("a bebida (pelo turco kahve)", "the drink (via Turkish kahve)", "la bebida (por el turco kahve)")},
    {"w": T("almirante", "admiral", "almirante"), "ar": "amīr", "s": T("comandante, emir", "commander, emir", "comandante, emir")},
    {"w": T("álcool", "alcohol", "alcohol"), "ar": "al-kuḥl", "s": T("pó fino, essência destilada", "fine powder, distilled essence", "polvo fino, esencia destilada")},
    {"w": T("alquimia", "alchemy", "alquimia"), "ar": "al-kīmiyāʾ", "s": T("a arte da transmutação", "the art of transmutation", "el arte de la transmutación")},
    {"w": T("zênite", "zenith", "cenit"), "ar": "samt ar-raʾs", "s": T("o caminho sobre a cabeça", "the path over the head", "el camino sobre la cabeza")},
    {"w": T("nadir", "nadir", "nadir"), "ar": "naẓīr", "s": T("o oposto (ao zênite)", "the opposite (of the zenith)", "el opuesto (al cenit)")},
    {"w": T("aldeia", "—", "aldea"), "ar": "aḍ-ḍayʿa", "s": T("povoado, propriedade rural", "village, rural estate", "poblado, finca")},
]

AULA = [
    {"id": "antes", "titulo": T("Antes da leitura", "Before reading", "Antes de la lectura"),
     "itens": [
        T("Apresente o autor e sua dupla identidade: um professor carioca que se fez passar por escritor árabe. Pergunte à turma por que alguém faria isso.",
          "Introduce the author and his double identity: a teacher from Rio de Janeiro who passed himself off as an Arab writer. Ask the class why someone would do that.",
          "Presenta al autor y su doble identidad: un profesor de Río de Janeiro que se hizo pasar por escritor árabe. Pregunta a la clase por qué alguien haría algo así."),
        T("Converse sobre o que a civilização árabe legou à ciência e à matemática — algarismos, álgebra, astronomia — usando a seção Legado como apoio.",
          "Discuss what Arab civilisation bequeathed to science and mathematics (numerals, algebra, astronomy), using the Legacy section as support.",
          "Conversa sobre lo que la civilización árabe legó a la ciencia y la matemática (cifras, álgebra, astronomía), con la sección Legado como apoyo."),
        T("Peça que os alunos pesquisem palavras de origem árabe na própria língua e montem um mural.",
          "Ask students to research words of Arabic origin in their own language and build a wall display.",
          "Pide a los alumnos que investiguen palabras de origen árabe en su propia lengua y armen un mural."),
        T("Leia em voz alta uma história das Mil e uma noites e explique a narrativa em cadeia, em que um conto abre caminho para outro.",
          "Read aloud a tale from the Thousand and One Nights and explain the chained narrative, in which one story opens the way to another.",
          "Lee en voz alta un cuento de Las mil y una noches y explica la narración en cadena, en la que un relato abre paso a otro."),
        T("Proponha um dos desafios — os 35 camelos funcionam bem — sem dar a resposta. Recolha os palpites e deixe que a leitura os confirme ou desminta.",
          "Pose one of the puzzles (the 35 camels works well) without giving the answer. Collect the guesses and let the reading confirm or refute them.",
          "Plantea uno de los desafíos (los 35 camellos funcionan bien) sin dar la respuesta. Recoge las conjeturas y deja que la lectura las confirme o las desmienta."),
     ]},
    {"id": "durante", "titulo": T("Durante a leitura", "While reading", "Durante la lectura"),
     "itens": [
        T("Mantenha um diário de bordo da viagem: em cada capítulo, onde estão os personagens, quem aparece e qual problema surge.",
          "Keep a travel log: for each chapter, where the characters are, who appears and what problem arises.",
          "Lleva un diario de viaje: en cada capítulo, dónde están los personajes, quién aparece y qué problema surge."),
        T("Antes de ler a solução de Beremiz, pause e deixe os grupos tentarem. Depois comparem os caminhos de raciocínio, não só o resultado.",
          "Before reading Beremiz's solution, pause and let groups try. Then compare their lines of reasoning, not just the answer.",
          "Antes de leer la solución de Beremiz, haz una pausa y deja que los grupos lo intenten. Luego comparen los caminos de razonamiento, no solo el resultado."),
        T("Anote provérbios, conselhos e expressões religiosas que os personagens usam e discuta o que revelam sobre a cultura retratada.",
          "Note proverbs, advice and religious expressions the characters use and discuss what they reveal about the culture portrayed.",
          "Anota proverbios, consejos y expresiones religiosas que usan los personajes y discute lo que revelan de la cultura retratada."),
     ]},
    {"id": "depois", "titulo": T("Depois da leitura", "After reading", "Después de la lectura"),
     "itens": [
        T("Organize um debate sobre a estrutura do livro comparada às Mil e uma noites, a construção dos personagens e o modo como tempo e espaço aparecem.",
          "Hold a debate on the book's structure compared with the Thousand and One Nights, how the characters are built and how time and place appear.",
          "Organiza un debate sobre la estructura del libro comparada con Las mil y una noches, la construcción de los personajes y cómo aparecen el tiempo y el espacio."),
        T("Pergunte que sentimentos a leitura despertou e o que os alunos pensam das escolhas de Beremiz — por exemplo, recusar riquezas.",
          "Ask what feelings the reading stirred and what students think of Beremiz's choices, such as turning down riches.",
          "Pregunta qué sentimientos despertó la lectura y qué piensan los alumnos de las decisiones de Beremiz, como rechazar riquezas."),
        T("Discuta como o livro mudou (ou não) a imagem que a turma tinha do mundo árabe e do islã, e trate de intolerância religiosa e preconceito.",
          "Discuss how the book changed (or did not change) the class's image of the Arab world and Islam, and address religious intolerance and prejudice.",
          "Discute cómo el libro cambió (o no) la imagen que la clase tenía del mundo árabe y del islam, y aborda la intolerancia religiosa y el prejuicio."),
        T("Monte um clube de leitura com outros livros de Malba Tahan, como Matemática divertida e curiosa, Lendas do deserto ou Mil histórias sem fim.",
          "Start a reading club with other books by Malba Tahan, such as Matemática divertida e curiosa, Lendas do deserto or Mil histórias sem fim.",
          "Organiza un club de lectura con otros libros de Malba Tahan, como Matemática divertida e curiosa, Lendas do deserto o Mil histórias sem fim."),
     ]},
    {"id": "inter", "titulo": T("Projeto interdisciplinar", "Cross-curricular project", "Proyecto interdisciplinario"),
     "itens": [
        T("Matemática: frações (35 camelos), proporção (oito pães), equações (21 jarras), potências (xadrez), lógica (cinco véus).",
          "Mathematics: fractions (35 camels), proportion (eight loaves), equations (21 jars), powers (chess), logic (five veils).",
          "Matemática: fracciones (35 camellos), proporción (ocho panes), ecuaciones (21 jarras), potencias (ajedrez), lógica (cinco velos)."),
        T("História e Geografia: mapeie a rota Samarra–Bagdá–Constantinopla e pesquise o califado abássida e a Casa da Sabedoria.",
          "History and Geography: map the Samarra–Baghdad–Constantinople route and research the Abbasid caliphate and the House of Wisdom.",
          "Historia y Geografía: traza la ruta Samarra–Bagdad–Constantinopla e investiga el califato abasí y la Casa de la Sabiduría."),
        T("Arte e Música: estude a geometria dos mosaicos islâmicos e escute música do mundo árabe; os alunos podem criar padrões com régua e compasso.",
          "Art and Music: study the geometry of Islamic tilework and listen to music from the Arab world; students can create patterns with ruler and compass.",
          "Arte y Música: estudia la geometría de los mosaicos islámicos y escucha música del mundo árabe; los alumnos pueden crear patrones con regla y compás."),
        T("Educação Física: uma gincana de desafios matemáticos, com estações e equipes, fecha bem um sarau sobre a cultura árabe.",
          "Physical Education: a scavenger hunt of maths puzzles, with stations and teams, rounds off an evening on Arab culture.",
          "Educación Física: una gincana de desafíos matemáticos, con estaciones y equipos, cierra bien una velada sobre la cultura árabe."),
        T("Comemore o 6 de maio, aniversário de Júlio César de Mello e Souza e Dia Nacional da Matemática no Brasil.",
          "Celebrate 6 May, Júlio César de Mello e Souza's birthday and National Mathematics Day in Brazil.",
          "Celebra el 6 de mayo, cumpleaños de Júlio César de Mello e Souza y Día Nacional de la Matemática en Brasil."),
     ]},
    {"id": "perguntas", "titulo": T("Perguntas para conversar", "Questions to discuss", "Preguntas para conversar"),
     "itens": [
        T("Por que Beremiz devolve o camelo emprestado e fica com o outro? Foi justo?", "Why does Beremiz return the lent camel and keep the other? Was it fair?", "¿Por qué Beremiz devuelve el camello prestado y se queda con el otro? ¿Fue justo?"),
        T("O que muda numa história quando quem a conta não é o herói?", "What changes in a story when the person telling it is not the hero?", "¿Qué cambia en una historia cuando quien la cuenta no es el héroe?"),
        T("Um autor brasileiro escrevendo como árabe: homenagem, disfarce ou as duas coisas?", "A Brazilian author writing as an Arab: tribute, disguise or both?", "Un autor brasileño escribiendo como árabe: ¿homenaje, disfraz o ambas cosas?"),
        T("Onde a matemática aparece na sua vida sem que você perceba?", "Where does mathematics appear in your life without you noticing?", "¿Dónde aparece la matemática en tu vida sin que te des cuenta?"),
        T("Que tesouro Beremiz escolhe no fim? Você faria a mesma escolha?", "What treasure does Beremiz choose in the end? Would you make the same choice?", "¿Qué tesoro elige Beremiz al final? ¿Harías la misma elección?"),
     ]},
]

SOBRE = [
    {"id": "obra", "titulo": T("A obra", "The book", "La obra"),
     "texto": T(
        "O Homem que Calculava foi publicado em 1938 e se tornou um dos livros brasileiros mais lidos do século XX, traduzido para muitas línguas. É um romance juvenil ambientado no mundo árabe medieval, com 34 capítulos, além de introdução e apêndice assinados pelo suposto tradutor.\n\n"
        "A matemática é o eixo da história, mas não está sozinha: o livro mistura problemas e lendas, provérbios e diálogos, e defende o respeito entre pessoas de crenças diferentes. Monteiro Lobato previu que a obra atravessaria gerações — e acertou.",
        "O Homem que Calculava (The Man Who Counted) was published in 1938 and became one of the most widely read Brazilian books of the 20th century, translated into many languages. It is a novel for young readers set in the medieval Arab world, with 34 chapters plus an introduction and appendix signed by the supposed translator.\n\n"
        "Mathematics is the backbone of the story, but it is not alone: the book mixes problems and legends, proverbs and dialogue, and champions respect between people of different faiths. Monteiro Lobato predicted the book would outlast generations, and he was right.",
        "O Homem que Calculava (El hombre que calculaba) se publicó en 1938 y se convirtió en uno de los libros brasileños más leídos del siglo XX, traducido a muchas lenguas. Es una novela juvenil ambientada en el mundo árabe medieval, con 34 capítulos, además de una introducción y un apéndice firmados por el supuesto traductor.\n\n"
        "La matemática es el eje de la historia, pero no está sola: el libro mezcla problemas y leyendas, proverbios y diálogos, y defiende el respeto entre personas de creencias distintas. Monteiro Lobato predijo que la obra atravesaría generaciones, y acertó.")},
    {"id": "autor", "titulo": T("O autor por trás da máscara", "The author behind the mask", "El autor tras la máscara"),
     "texto": T(
        "Júlio César de Mello e Souza nasceu no Rio de Janeiro em 6 de maio de 1895 e morreu em Recife em 1974. Estudou no Colégio Militar e no Colégio Pedro II, formou-se engenheiro e foi professor de matemática por décadas, defensor de um ensino com jogos, histórias e problemas do cotidiano. Publicou mais de cem livros.\n\n"
        "Como era difícil publicar sendo brasileiro e desconhecido, inventou Malba Tahan, um escritor árabe com biografia completa, e um tradutor, Breno Alencar Bianco. Quando a farsa foi revelada, o nome já era tão famoso que Getúlio Vargas o autorizou a usá-lo na carteira de identidade. Em 2013, a data de seu nascimento passou a ser o Dia Nacional da Matemática no Brasil.",
        "Júlio César de Mello e Souza was born in Rio de Janeiro on 6 May 1895 and died in Recife in 1974. He studied at the Colégio Militar and the Colégio Pedro II, trained as an engineer and taught mathematics for decades, championing teaching through games, stories and everyday problems. He published more than a hundred books.\n\n"
        "Because it was hard to get published as an unknown Brazilian, he invented Malba Tahan, an Arab writer with a complete biography, and a translator, Breno Alencar Bianco. When the ruse came to light the name was already so famous that Getúlio Vargas allowed him to use it on his identity card. In 2013 his birthday became Brazil's National Mathematics Day.",
        "Júlio César de Mello e Souza nació en Río de Janeiro el 6 de mayo de 1895 y murió en Recife en 1974. Estudió en el Colégio Militar y en el Colégio Pedro II, se formó como ingeniero y fue profesor de matemática durante décadas, defensor de una enseñanza con juegos, historias y problemas cotidianos. Publicó más de cien libros.\n\n"
        "Como era difícil publicar siendo brasileño y desconocido, inventó a Malba Tahan, un escritor árabe con biografía completa, y a un traductor, Breno Alencar Bianco. Cuando se reveló el engaño, el nombre ya era tan famoso que Getúlio Vargas le autorizó a usarlo en su documento de identidad. En 2013, la fecha de su nacimiento pasó a ser el Día Nacional de la Matemática en Brasil.")},
    {"id": "forma", "titulo": T("Histórias em cadeia", "Chained stories", "Historias en cadena"),
     "texto": T(
        "Como Sherazade nas Mil e uma noites, o narrador costura episódios que se abrem uns para os outros: cada caso termina chamando o próximo, e dentro de alguns há outras histórias, como a lenda do xadrez. O estilo imita a tradição oral árabe — diálogos, frases curtas, paralelismos, provérbios e desafios de lógica — e a fé islâmica dos personagens marca a dedicatória, as falas e o sistema de valores.\n\n"
        "O livro é dedicado a matemáticos que não eram muçulmanos, com um pedido de misericórdia divina para eles; no fim, o muçulmano Beremiz se casa com a cristã Telassim. Fé, razão e tolerância se entrelaçam do começo ao fim.",
        "Like Scheherazade in the Thousand and One Nights, the narrator stitches together episodes that open onto one another: each case ends by calling up the next, and some contain other stories, such as the legend of chess. The style imitates the Arab oral tradition (dialogue, short sentences, parallelism, proverbs and logic puzzles) and the characters' Islamic faith shapes the dedication, their speech and the book's values.\n\n"
        "The book is dedicated to mathematicians who were not Muslims, with a plea for divine mercy upon them; at the end the Muslim Beremiz marries the Christian Telassim. Faith, reason and tolerance are interwoven from beginning to end.",
        "Como Sherezade en Las mil y una noches, el narrador cose episodios que se abren unos a otros: cada caso termina llamando al siguiente, y dentro de algunos hay otras historias, como la leyenda del ajedrez. El estilo imita la tradición oral árabe (diálogos, frases cortas, paralelismos, proverbios y desafíos de lógica) y la fe islámica de los personajes marca la dedicatoria, sus palabras y su sistema de valores.\n\n"
        "El libro está dedicado a matemáticos que no eran musulmanes, con un ruego de misericordia divina para ellos; al final, el musulmán Beremiz se casa con la cristiana Telassim. Fe, razón y tolerancia se entrelazan de principio a fin.")},
    {"id": "app", "titulo": T("Sobre este app", "About this app", "Acerca de esta app"),
     "texto": T(
        "Este app é uma porta de entrada para o livro, não uma reprodução dele: os resumos, os desafios recontados e os comentários foram escritos para o galer.ia.br. O enigma dos cinco véus é uma variação criada aqui. O roteiro da Sala de aula se inspira no manual do professor da edição da Editora Record (2018), elaborado por Daniele Mendes. Para ler a obra completa, procure uma edição do livro.",
        "This app is a doorway into the book, not a reproduction of it: the summaries, retold puzzles and commentary were written for galer.ia.br. The five-veils riddle is a variation created here. The Classroom guide draws on the teacher's manual for the Editora Record edition (2018), prepared by Daniele Mendes. To read the whole work, look for an edition of the book.",
        "Esta app es una puerta de entrada al libro, no una reproducción de él: los resúmenes, los desafíos recontados y los comentarios se escribieron para galer.ia.br. El enigma de los cinco velos es una variación creada aquí. La guía En el aula se inspira en el manual del profesor de la edición de Editora Record (2018), elaborado por Daniele Mendes. Para leer la obra completa, busca una edición del libro.")},
]

GLOSSARIO = [
    {"t": T("Califa", "Caliph", "Califa"), "d": T("Chefe político e religioso da comunidade muçulmana; em Bagdá, a dinastia abássida.", "Political and religious head of the Muslim community; in Baghdad, the Abbasid dynasty.", "Jefe político y religioso de la comunidad musulmana; en Bagdad, la dinastía abasí.")},
    {"t": T("Vizir", "Vizier", "Visir"), "d": T("Ministro de um califa ou sultão; o grão-vizir é o principal deles.", "Minister of a caliph or sultan; the grand vizier is the chief among them.", "Ministro de un califa o sultán; el gran visir es el principal.")},
    {"t": T("Xeque", "Sheikh", "Jeque"), "d": T("Título de respeito para chefes de família, de tribo ou homens sábios.", "Title of respect for heads of families or tribes, or for learned men.", "Título de respeto para jefes de familia o de tribu, o para hombres sabios.")},
    {"t": T("Alá", "Allah", "Alá"), "d": T("Deus, em árabe; o mesmo Deus de judeus e cristãos, compreendido pela fé islâmica.", "God, in Arabic; the same God of Jews and Christians, as understood by the Islamic faith.", "Dios, en árabe; el mismo Dios de judíos y cristianos, entendido desde la fe islámica.")},
    {"t": T("Alcorão", "Qur'an", "Corán"), "d": T("Livro sagrado do islã; o nome significa «recitação».", "The holy book of Islam; the name means “recitation”.", "Libro sagrado del islam; el nombre significa «recitación».")},
    {"t": T("Dinar", "Dinar", "Dinar"), "d": T("Moeda de ouro usada no mundo islâmico medieval.", "Gold coin used in the medieval Islamic world.", "Moneda de oro usada en el mundo islámico medieval.")},
    {"t": T("Caravana", "Caravan", "Caravana"), "d": T("Grupo de viajantes e animais de carga que cruzam o deserto juntos.", "A group of travellers and pack animals crossing the desert together.", "Grupo de viajeros y animales de carga que cruzan juntos el desierto.")},
    {"t": T("Narrador testemunha", "Witness narrator", "Narrador testigo"), "d": T("Quem conta a história em primeira pessoa sem ser o protagonista (homodiegético).", "One who tells the story in the first person without being its protagonist (homodiegetic).", "Quien cuenta la historia en primera persona sin ser el protagonista (homodiegético).")},
    {"t": T("Narrativa em cadeia", "Chained narrative", "Narración en cadena"), "d": T("Histórias encaixadas umas nas outras, ligadas por um narrador, como nas Mil e uma noites (mise en abyme).", "Stories nested within one another, linked by a narrator, as in the Thousand and One Nights (mise en abyme).", "Historias encajadas unas en otras, unidas por un narrador, como en Las mil y una noches (mise en abyme).")},
    {"t": T("Pseudônimo", "Pseudonym", "Seudónimo"), "d": T("Nome inventado com que um autor assina sua obra.", "An invented name under which an author signs their work.", "Nombre inventado con el que un autor firma su obra.")},
    {"t": T("Fração", "Fraction", "Fracción"), "d": T("Parte de um todo, como 1/2 ou 1/9; base do problema dos 35 camelos.", "Part of a whole, such as 1/2 or 1/9; the basis of the 35-camels problem.", "Parte de un todo, como 1/2 o 1/9; base del problema de los 35 camellos.")},
    {"t": T("Progressão geométrica", "Geometric progression", "Progresión geométrica"), "d": T("Sequência em que cada termo é o anterior multiplicado por um mesmo número, como 1, 2, 4, 8…", "A sequence in which each term is the previous one multiplied by the same number, such as 1, 2, 4, 8…", "Sucesión en la que cada término es el anterior multiplicado por un mismo número, como 1, 2, 4, 8…")},
    {"t": T("Divisor próprio", "Proper divisor", "Divisor propio"), "d": T("Divisor de um número diferente dele mesmo: os de 6 são 1, 2 e 3.", "A divisor of a number other than the number itself: those of 6 are 1, 2 and 3.", "Divisor de un número distinto de él mismo: los de 6 son 1, 2 y 3.")},
    {"t": T("Número perfeito", "Perfect number", "Número perfecto"), "d": T("Número igual à soma dos seus divisores próprios, como 6 = 1 + 2 + 3.", "A number equal to the sum of its proper divisors, such as 6 = 1 + 2 + 3.", "Número igual a la suma de sus divisores propios, como 6 = 1 + 2 + 3.")},
    {"t": T("Quadrado mágico", "Magic square", "Cuadrado mágico"), "d": T("Tabela de números em que linhas, colunas e diagonais têm a mesma soma.", "A grid of numbers whose rows, columns and diagonals have the same sum.", "Tabla de números cuyas filas, columnas y diagonales tienen la misma suma.")},
    {"t": T("Fatorial", "Factorial", "Factorial"), "d": T("Produto de todos os inteiros de 1 até n; 4! = 1 × 2 × 3 × 4 = 24.", "The product of all whole numbers from 1 to n; 4! = 1 × 2 × 3 × 4 = 24.", "Producto de todos los enteros de 1 a n; 4! = 1 × 2 × 3 × 4 = 24.")},
]

DATA = {"meta": META, "ui": UI, "jornada": JORNADA, "desafios": DESAFIOS, "personagens": PERSONAGENS,
        "legado": LEGADO, "palavras": PALAVRAS, "aula": AULA, "sobre": SOBRE, "glossario": GLOSSARIO}
