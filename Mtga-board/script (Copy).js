class MTGAGameAnalyzer {
    constructor() {
        this.currentTurn = 3;
        this.currentPhase = 'main';
        this.selectedCard = null;
        this.gameState = {
            opponent: {
                life: 20,
                handSize: 5,
                library: 45,
                graveyard: 8,
                poison: 0,
                lands: 3,
                creatures: 3,
                artifacts: 2,
                enchantments: 1
            },
            player: {
                life: 18,
                handSize: 6,
                library: 42,
                graveyard: 5,
                poison: 0,
                lands: 2,
                creatures: 1,
                artifacts: 5,
                enchantments: 2,
                mana: {
                    white: 2,
                    blue: 3,
                    black: 1,
                    red: 2,
                    green: 0,
                    colorless: 1
                }
            },
            stack: []
        };

        this.cardImages = {
            creature: 'https://cards.scryfall.io/normal/front/0/b/0b5a9827-8cdf-4e3b-91d3-411eeda6870f.jpg?1562826179',
            land: 'https://cards.scryfall.io/normal/front/2/0/20638659-bd94-45b3-b5c6-6c6fc8e8e93c.jpg?1562638458',
            artifact: 'https://cards.scryfall.io/normal/front/3/1/312e7e5d-30c0-4c75-ba5d-b3907c87fb6e.jpg?1562741254',
            enchantment: 'https://cards.scryfall.io/normal/front/6/f/6fc6c550-8f9d-4e5d-8892-9e6bfe8c14eb.jpg?1562233394'
        };

        this.initializeElements();
        this.initializeEvents();
        this.initializeGameState();
        this.updateUI();
    }

    initializeElements() {
        // Elementos de controle
        this.turnNumberEl = document.getElementById('turn-number');
        this.phaseLabelEl = document.getElementById('phase-label');
        this.prevTurnBtn = document.getElementById('prev-turn');
        this.nextTurnBtn = document.getElementById('next-turn');
        
        // Elementos do oponente
        this.opponentLifeEl = document.getElementById('opponent-life');
        this.opponentHandEl = document.getElementById('opponent-hand');
        this.opponentLibraryEl = document.getElementById('opponent-library');
        this.opponentGraveyardEl = document.getElementById('opponent-graveyard');
        this.opponentPoisonEl = document.getElementById('opponent-poison');
        
        // Elementos do jogador
        this.playerLifeEl = document.getElementById('player-life');
        this.playerHandEl = document.getElementById('player-hand');
        this.playerLibraryEl = document.getElementById('player-library');
        this.playerGraveyardEl = document.getElementById('player-graveyard');
        this.playerPoisonEl = document.getElementById('player-poison');
        
        // Containers de cartas
        this.opponentLandsGrid = document.getElementById('opponent-lands');
        this.opponentCreaturesGrid = document.getElementById('opponent-creatures');
        this.opponentArtifactsGrid = document.getElementById('opponent-artifacts');
        this.opponentEnchantmentsGrid = document.getElementById('opponent-enchantments');
        
        this.playerLandsGrid = document.getElementById('player-lands');
        this.playerCreaturesGrid = document.getElementById('player-creatures');
        this.playerArtifactsGrid = document.getElementById('player-artifacts');
        this.playerEnchantmentsGrid = document.getElementById('player-enchantments');
        this.playerHandCards = document.getElementById('player-hand-cards');
        
        // Elementos da stack
        this.stackIndicator = document.getElementById('stack-indicator');
        this.stackCountEl = document.getElementById('stack-count');
        
        // Console
        this.consoleOutput = document.getElementById('console-output');
        
        // Modal
        this.cardModal = document.getElementById('card-modal');
        this.modalCloseBtn = document.getElementById('modal-close');
        
        // Botões
        this.backBtn = document.getElementById('back-btn');
        this.analyzeBtn = document.getElementById('analyze-btn');
        this.castBtn = document.getElementById('cast-btn');
        this.attackBtn = document.getElementById('attack-btn');
        this.blockBtn = document.getElementById('block-btn');
        this.tapBtn = document.getElementById('tap-btn');
        this.untapBtn = document.getElementById('untap-btn');
        this.endTurnBtn = document.getElementById('end-turn-btn');
        this.clearConsoleBtn = document.getElementById('clear-console');
    }

    initializeEvents() {
        // Controle de turnos
        this.prevTurnBtn.addEventListener('click', () => this.changeTurn(-1));
        this.nextTurnBtn.addEventListener('click', () => this.changeTurn(1));
        
        // Botões de fase
        document.querySelectorAll('.phase-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setPhase(e.target.textContent));
        });
        
        // Botões de ação
        this.backBtn.addEventListener('click', () => this.goBack());
        this.analyzeBtn.addEventListener('click', () => this.showAnalysis());
        this.castBtn.addEventListener('click', () => this.castSpell());
        this.attackBtn.addEventListener('click', () => this.declareAttack());
        this.blockBtn.addEventListener('click', () => this.declareBlock());
        this.tapBtn.addEventListener('click', () => this.tapSelected());
        this.untapBtn.addEventListener('click', () => this.untapSelected());
        this.endTurnBtn.addEventListener('click', () => this.endTurn());
        this.clearConsoleBtn.addEventListener('click', () => this.clearConsole());
        
        // Modal
        this.modalCloseBtn.addEventListener('click', () => this.closeModal());
        this.cardModal.addEventListener('click', (e) => {
            if (e.target === this.cardModal) this.closeModal();
        });
        
        // Stack indicator
        this.stackIndicator.addEventListener('click', () => this.showStack());
    }

    initializeGameState() {
        // Inicializar cartas do oponente
        this.createCards('opponent', 'land', this.gameState.opponent.lands, this.opponentLandsGrid);
        this.createCards('opponent', 'creature', this.gameState.opponent.creatures, this.opponentCreaturesGrid);
        this.createCards('opponent', 'artifact', this.gameState.opponent.artifacts, this.opponentArtifactsGrid);
        this.createCards('opponent', 'enchantment', this.gameState.opponent.enchantments, this.opponentEnchantmentsGrid);
        
        // Inicializar cartas do jogador
        this.createCards('player', 'land', this.gameState.player.lands, this.playerLandsGrid);
        this.createCards('player', 'creature', this.gameState.player.creatures, this.playerCreaturesGrid);
        this.createCards('player', 'artifact', this.gameState.player.artifacts, this.playerArtifactsGrid);
        this.createCards('player', 'enchantment', this.gameState.player.enchantments, this.playerEnchantmentsGrid);
        
        // Inicializar mão do jogador
        this.createHandCards(this.gameState.player.handSize);
    }

    createCards(owner, type, count, container) {
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            const card = document.createElement('div');
            card.className = `card ${type}`;
            card.dataset.owner = owner;
            card.dataset.type = type;
            card.dataset.id = `${owner}-${type}-${i}`;
            
            const img = document.createElement('img');
            img.className = 'card-image';
            img.src = this.cardImages[type];
            img.alt = `${type} card`;
            
            const overlay = document.createElement('div');
            overlay.className = 'card-overlay';
            
            const name = document.createElement('div');
            name.className = 'card-name';
            
            const stats = document.createElement('div');
            stats.className = 'card-stats';
            
            // Configurar baseado no tipo
            switch(type) {
                case 'creature':
                    name.textContent = i === 0 ? 'Kiki-Jiki, Mirror Breaker' : `Criatura ${i + 1}`;
                    stats.textContent = i === 0 ? '2/2' : `${Math.floor(Math.random() * 5) + 1}/${Math.floor(Math.random() * 5) + 1}`;
                    break;
                case 'land':
                    name.textContent = i === 0 ? 'Glacial Fortress' : `Terreno ${i + 1}`;
                    stats.textContent = '';
                    break;
                case 'artifact':
                    name.textContent = i === 0 ? 'Helm of the Host' : `Artefato ${i + 1}`;
                    stats.textContent = '';
                    break;
                case 'enchantment':
                    name.textContent = i === 0 ? 'Darkest Hour' : `Encantamento ${i + 1}`;
                    stats.textContent = '';
                    break;
            }
            
            overlay.appendChild(name);
            overlay.appendChild(stats);
            
            card.appendChild(img);
            card.appendChild(overlay);
            
            // Eventos da carta
            card.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectCard(card);
                this.showCardModal(type, name.textContent);
            });
            
            card.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                this.toggleTap(card);
            });
            
            container.appendChild(card);
        }
    }

    createHandCards(count) {
        this.playerHandCards.innerHTML = '';
        const handCountEl = document.getElementById('hand-card-count');
        handCountEl.textContent = count;
        
        const cardTypes = ['creature', 'land', 'artifact', 'enchantment'];
        
        for (let i = 0; i < count; i++) {
            const type = cardTypes[Math.floor(Math.random() * cardTypes.length)];
            const card = document.createElement('div');
            card.className = `card ${type}`;
            card.dataset.owner = 'player';
            card.dataset.type = 'hand';
            card.dataset.id = `player-hand-${i}`;
            
            const img = document.createElement('img');
            img.className = 'card-image';
            img.src = this.cardImages[type];
            img.alt = `${type} card`;
            
            const overlay = document.createElement('div');
            overlay.className = 'card-overlay';
            
            const name = document.createElement('div');
            name.className = 'card-name';
            name.textContent = this.getRandomCardName(type, i);
            
            const stats = document.createElement('div');
            stats.className = 'card-stats';
            
            if (type === 'creature') {
                stats.textContent = `${Math.floor(Math.random() * 5) + 1}/${Math.floor(Math.random() * 5) + 1}`;
            }
            
            overlay.appendChild(name);
            overlay.appendChild(stats);
            
            card.appendChild(img);
            card.appendChild(overlay);
            
            // Eventos da carta na mão
            card.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectCard(card);
                this.showCardModal(type, name.textContent);
                this.log(`Carta selecionada da mão: ${name.textContent}`);
            });
            
            this.playerHandCards.appendChild(card);
        }
    }

    getRandomCardName(type, index) {
        const names = {
            creature: ['Lightning Bolt', 'Counterspell', 'Giant Growth', 'Doom Blade', 'Shock'],
            land: ['Mountain', 'Island', 'Forest', 'Swamp', 'Plains'],
            artifact: ['Sol Ring', 'Lightning Greaves', 'Sensei\'s Divining Top', 'Skullclamp'],
            enchantment: ['Rancor', 'Oblivion Ring', 'Pacifism', 'Curiosity']
        };
        
        return names[type][index % names[type].length] || `${type} card`;
    }

    selectCard(card) {
        // Desselecionar carta anterior
        if (this.selectedCard) {
            this.selectedCard.classList.remove('selected');
        }
        
        // Selecionar nova carta
        card.classList.add('selected');
        this.selectedCard = card;
        
        this.log(`Carta selecionada: ${card.dataset.id}`);
    }

    toggleTap(card) {
        card.classList.toggle('tapped');
        const action = card.classList.contains('tapped') ? 'virada' : 'desvirada';
        this.log(`Carta ${action}: ${card.dataset.id}`);
    }

    showCardModal(type, name) {
        const modal = this.cardModal;
        const modalName = document.getElementById('modal-card-name');
        const modalImage = document.getElementById('modal-card-image');
        const modalType = document.getElementById('modal-card-type');
        const modalText = document.getElementById('modal-card-text');
        const modalPower = document.getElementById('modal-card-power');
        const modalMana = document.getElementById('modal-card-mana-cost');
        
        // Configurar baseado no tipo
        switch(type) {
            case 'creature':
                modalName.textContent = 'Kiki-Jiki, Mirror Breaker';
                modalImage.src = this.cardImages.creature;
                modalType.textContent = 'Lendário Criatura — Goblin Artificeiro';
                modalText.textContent = '{T}: Crie uma ficha que seja uma cópia de outra criatura alvo que você controla, exceto que ela tem ímpeto. Sacrifique-a no início da próxima etapa final.';
                modalPower.textContent = '2/2';
                modalMana.textContent = '{2}{R}{R}';
                break;
            case 'land':
                modalName.textContent = 'Glacial Fortress';
                modalImage.src = this.cardImages.land;
                modalType.textContent = 'Terreno';
                modalText.textContent = 'Glacial Fortress entra no campo de batalha virado a menos que você controle uma Ilha ou um Planície. {T}: Adicione {W} ou {U}.';
                modalPower.textContent = '';
                modalMana.textContent = '';
                break;
            case 'artifact':
                modalName.textContent = 'Helm of the Host';
                modalImage.src = this.cardImages.artifact;
                modalType.textContent = 'Artefato Lendário — Equipamento';
                modalText.textContent = 'No início do combate em seu turno, crie uma ficha que seja uma cópia da criatura equipada, exceto que a ficha não é lendária e ganha ímpeto. A ficha ganha uma ficha +1/+1. Equipar {5}';
                modalPower.textContent = '';
                modalMana.textContent = '{4}';
                break;
            case 'enchantment':
                modalName.textContent = 'Darkest Hour';
                modalImage.src = this.cardImages.enchantment;
                modalType.textContent = 'Encantamento';
                modalText.textContent = 'Todas as criaturas são pretas.';
                modalPower.textContent = '';
                modalMana.textContent = '{B}';
                break;
            default:
                modalName.textContent = name;
                modalImage.src = this.cardImages.creature;
                modalType.textContent = 'Carta de Magia';
                modalText.textContent = 'Esta é uma carta de exemplo para demonstração.';
                modalPower.textContent = '';
                modalMana.textContent = '{3}';
        }
        
        modal.classList.add('active');
    }

    closeModal() {
        this.cardModal.classList.remove('active');
    }

    changeTurn(delta) {
        this.currentTurn += delta;
        if (this.currentTurn < 1) this.currentTurn = 1;
        
        this.turnNumberEl.textContent = this.currentTurn;
        
        // Atualizar fase para início se for turno novo
        if (delta > 0) {
            this.setPhase('Início');
            this.log(`Turno ${this.currentTurn} iniciado.`);
        } else {
            this.log(`Retrocedido para turno ${this.currentTurn}.`);
        }
        
        // Atualizar estado do jogo baseado no turno
        this.updateGameStateByTurn();
        this.updateUI();
    }

    setPhase(phase) {
        this.currentPhase = phase.toLowerCase().replace('-', '');
        this.phaseLabelEl.textContent = phase;
        
        // Atualizar botões ativos
        document.querySelectorAll('.phase-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.textContent === phase) {
                btn.classList.add('active');
            }
        });
        
        this.log(`Fase alterada para: ${phase}`);
    }

    updateGameStateByTurn() {
        // Simular mudanças no estado do jogo baseado no turno
        if (this.currentTurn === 3) {
            this.gameState.player.life = 18;
            this.gameState.opponent.life = 20;
            this.gameState.player.handSize = 6;
            this.gameState.opponent.handSize = 5;
        } else if (this.currentTurn === 4) {
            this.gameState.player.life = 16;
            this.gameState.opponent.life = 19;
        }
    }

    updateUI() {
        // Atualizar stats do oponente
        this.opponentLifeEl.textContent = this.gameState.opponent.life;
        this.opponentHandEl.textContent = this.gameState.opponent.handSize;
        this.opponentLibraryEl.textContent = this.gameState.opponent.library;
        this.opponentGraveyardEl.textContent = this.gameState.opponent.graveyard;
        this.opponentPoisonEl.textContent = this.gameState.opponent.poison;
        
        // Atualizar stats do jogador
        this.playerLifeEl.textContent = this.gameState.player.life;
        this.playerHandEl.textContent = this.gameState.player.handSize;
        this.playerLibraryEl.textContent = this.gameState.player.library;
        this.playerGraveyardEl.textContent = this.gameState.player.graveyard;
        this.playerPoisonEl.textContent = this.gameState.player.poison;
        
        // Atualizar stack
        this.stackCountEl.textContent = this.gameState.stack.length;
    }

    // Ações do jogo
    castSpell() {
        if (!this.selectedCard) {
            this.log('Selecione uma carta para conjurar.');
            return;
        }
        
        if (this.selectedCard.dataset.type === 'hand') {
            this.log(`Conjurando ${this.selectedCard.querySelector('.card-name').textContent}...`);
            // Simular mover carta da mão para o campo
            this.gameState.player.handSize--;
            this.createHandCards(this.gameState.player.handSize);
        } else {
            this.log('Ação de conjurar disponível apenas para cartas na mão.');
        }
    }

    declareAttack() {
        if (!this.selectedCard || this.selectedCard.dataset.owner !== 'player') {
            this.log('Selecione uma criatura sua para atacar.');
            return;
        }
        
        if (this.selectedCard.dataset.type !== 'creature') {
            this.log('Apenas criaturas podem atacar.');
            return;
        }
        
        if (this.selectedCard.classList.contains('tapped')) {
            this.log('Criatura virada não pode atacar.');
            return;
        }
        
        this.log(`${this.selectedCard.querySelector('.card-name').textContent} atacando!`);
        this.toggleTap(this.selectedCard);
    }

    declareBlock() {
        if (!this.selectedCard || this.selectedCard.dataset.owner !== 'player') {
            this.log('Selecione uma criatura sua para bloquear.');
            return;
        }
        
        if (this.selectedCard.dataset.type !== 'creature') {
            this.log('Apenas criaturas podem bloquear.');
            return;
        }
        
        this.log(`${this.selectedCard.querySelector('.card-name').textContent} bloqueando!`);
    }

    tapSelected() {
        if (!this.selectedCard) {
            this.log('Selecione uma carta para virar.');
            return;
        }
        
        if (this.selectedCard.dataset.owner !== 'player') {
            this.log('Você só pode virar suas próprias cartas.');
            return;
        }
        
        if (!this.selectedCard.classList.contains('tapped')) {
            this.toggleTap(this.selectedCard);
            this.log('Carta virada.');
        } else {
            this.log('Carta já está virada.');
        }
    }

    untapSelected() {
        if (!this.selectedCard) {
            this.log('Selecione uma carta para desvirar.');
            return;
        }
        
        if (this.selectedCard.dataset.owner !== 'player') {
            this.log('Você só pode desvirar suas próprias cartas.');
            return;
        }
        
        if (this.selectedCard.classList.contains('tapped')) {
            this.toggleTap(this.selectedCard);
            this.log('Carta desvirada.');
        } else {
            this.log('Carta já está desvirada.');
        }
    }

    endTurn() {
        this.log(`Turno ${this.currentTurn} finalizado.`);
        this.changeTurn(1);
    }

    showStack() {
        if (this.gameState.stack.length === 0) {
            this.log('Stack vazia.');
        } else {
            this.log(`Stack atual (${this.gameState.stack.length} efeitos):`);
            this.gameState.stack.forEach((effect, i) => {
                this.log(`  ${i + 1}. ${effect}`);
            });
        }
    }

    showAnalysis() {
        this.log('Abrindo análise detalhada do jogo...');
        // Aqui você implementaria a lógica para mostrar análise detalhada
        alert('Análise detalhada seria mostrada aqui.');
    }

    goBack() {
        this.log('Voltando para o menu principal...');
        // Aqui você implementaria a navegação de volta
        alert('Navegando de volta para o menu principal.');
    }

    // Utilitários
    log(message) {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.textContent = `[Turno ${this.currentTurn}] ${message}`;
        
        this.consoleOutput.appendChild(entry);
        this.consoleOutput.scrollTop = this.consoleOutput.scrollHeight;
        
        console.log(message);
    }

    clearConsole() {
        this.consoleOutput.innerHTML = '';
        this.log('Console limpo.');
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.game = new MTGAGameAnalyzer();
    
    // Adicionar teclas de atalho
    document.addEventListener('keydown', (e) => {
        switch(e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                window.game.changeTurn(-1);
                break;
            case 'ArrowRight':
                e.preventDefault();
                window.game.changeTurn(1);
                break;
            case 'Escape':
                window.game.closeModal();
                break;
            case 't':
            case 'T':
                if (window.game.selectedCard) {
                    window.game.toggleTap(window.game.selectedCard);
                }
                break;
        }
    });
});

// Adicionar funcionalidade às fases
document.addEventListener('DOMContentLoaded', function() {
    const phases = document.querySelectorAll('.phase');
    const subphases = document.querySelectorAll('.subphase');
    const currentPhaseStatus = document.querySelector('.current-phase-status');
    
    // Fases principais
    phases.forEach(phase => {
        phase.addEventListener('click', function() {
            // Remover classe active de todas as fases
            phases.forEach(p => p.classList.remove('active'));
            
            // Adicionar classe active à fase clicada
            this.classList.add('active');
            
            // Atualizar status
            const phaseName = this.querySelector('.phase-title').textContent.trim();
            currentPhaseStatus.innerHTML = `<i class="fas fa-arrow-right"></i> Fase Atual: ${phaseName}`;
            
            // Se houver subfases, ativar a primeira
            const firstSubphase = this.querySelector('.subphase');
            if (firstSubphase) {
                subphases.forEach(sp => sp.classList.remove('active'));
                firstSubphase.classList.add('active');
                updateSubphaseStatus(firstSubphase.textContent);
            } else {
                updateSubphaseStatus('');
            }
        });
    });
    
    // Subfases
    subphases.forEach(subphase => {
        subphase.addEventListener('click', function(e) {
            e.stopPropagation(); // Impedir que clique na subfase ative a fase
            
            // Encontrar a fase pai
            const parentPhase = this.closest('.phase');
            
            // Ativar apenas subfases dentro da mesma fase
            const allSubphasesInPhase = parentPhase.querySelectorAll('.subphase');
            allSubphasesInPhase.forEach(sp => sp.classList.remove('active'));
            
            this.classList.add('active');
            
            // Ativar também a fase pai
            phases.forEach(p => p.classList.remove('active'));
            parentPhase.classList.add('active');
            
            // Atualizar status
            const phaseName = parentPhase.querySelector('.phase-title').textContent.trim();
            updateSubphaseStatus(this.textContent);
            currentPhaseStatus.innerHTML = `<i class="fas fa-arrow-right"></i> Fase Atual: ${phaseName} - ${this.textContent}`;
        });
    });
    
    function updateSubphaseStatus(subphaseName) {
        // Aqui você pode adicionar lógica para atualizar outras partes da UI
        console.log(`Subfase alterada para: ${subphaseName}`);
    }
    
    // Navegação por teclado
    document.addEventListener('keydown', function(e) {
        const activePhase = document.querySelector('.phase.active');
        const activeSubphase = document.querySelector('.subphase.active');
        
        if (!activePhase) return;
        
        switch(e.key) {
            case 'ArrowUp':
                e.preventDefault();
                navigatePhases(-1);
                break;
            case 'ArrowDown':
                e.preventDefault();
                navigatePhases(1);
                break;
            case 'ArrowLeft':
                e.preventDefault();
                navigateSubphases(-1);
                break;
            case 'ArrowRight':
                e.preventDefault();
                navigateSubphases(1);
                break;
        }
    });
    
    function navigatePhases(direction) {
        const phases = document.querySelectorAll('.phase');
        const currentIndex = Array.from(phases).indexOf(document.querySelector('.phase.active'));
        let newIndex = currentIndex + direction;
        
        if (newIndex >= 0 && newIndex < phases.length) {
            phases[currentIndex].classList.remove('active');
            phases[newIndex].classList.add('active');
            
            const phaseName = phases[newIndex].querySelector('.phase-title').textContent.trim();
            currentPhaseStatus.innerHTML = `<i class="fas fa-arrow-right"></i> Fase Atual: ${phaseName}`;
            
            // Ativar primeira subfase se houver
            const firstSubphase = phases[newIndex].querySelector('.subphase');
            if (firstSubphase) {
                subphases.forEach(sp => sp.classList.remove('active'));
                firstSubphase.classList.add('active');
                updateSubphaseStatus(firstSubphase.textContent);
            }
        }
    }
    
    function navigateSubphases(direction) {
        const activePhase = document.querySelector('.phase.active');
        if (!activePhase) return;
        
        const subphases = activePhase.querySelectorAll('.subphase');
        if (subphases.length === 0) return;
        
        const activeSubphase = document.querySelector('.subphase.active');
        if (!activeSubphase) {
            subphases[0].classList.add('active');
            updateSubphaseStatus(subphases[0].textContent);
            return;
        }
        
        const currentIndex = Array.from(subphases).indexOf(activeSubphase);
        let newIndex = currentIndex + direction;
        
        if (newIndex >= 0 && newIndex < subphases.length) {
            activeSubphase.classList.remove('active');
            subphases[newIndex].classList.add('active');
            
            updateSubphaseStatus(subphases[newIndex].textContent);
            
            const phaseName = activePhase.querySelector('.phase-title').textContent.trim();
            currentPhaseStatus.innerHTML = `<i class="fas fa-arrow-right"></i> Fase Atual: ${phaseName} - ${subphases[newIndex].textContent}`;
        }
    }
    
    // Inicializar com primeira fase ativa
    if (phases.length > 0 && !document.querySelector('.phase.active')) {
        phases[0].click();
    }
});

class OpponentField {
    constructor() {
        this.cardImages = {
            land: 'https://cards.scryfall.io/normal/front/2/0/20638659-bd94-45b3-b5c6-6c6fc8e8e93c.jpg?1562638458',
            creature: 'https://cards.scryfall.io/normal/front/0/b/0b5a9827-8cdf-4e3b-91d3-411eeda6870f.jpg?1562826179',
            artifact: 'https://cards.scryfall.io/normal/front/3/1/312e7e5d-30c0-4c75-ba5d-b3907c87fb6e.jpg?1562741254',
            enchantment: 'https://cards.scryfall.io/normal/front/6/f/6fc6c550-8f9d-4e5d-8892-9e6bfe8c14eb.jpg?1562233394',
            planeswalker: 'https://cards.scryfall.io/normal/front/b/4/b4505c8d-2c6b-4b8b-8f2d-88ab5a8b3c89.jpg?1562847228',
            battle: 'https://cards.scryfall.io/normal/front/6/6/665b9a8e-df80-4a79-9c36-68694a87f14e.jpg?1684340679'
        };

        this.cardNames = {
            land: ['Glacial Fortress', 'Mountain', 'Island', 'Forest', 'Swamp', 'Plains'],
            creature: ['Kiki-Jiki, Mirror Breaker', 'Goblin Guide', 'Tarmogoyf', 'Snapcaster Mage'],
            artifact: ['Helm of the Host', 'Sol Ring', 'Lightning Greaves', 'Skullclamp'],
            enchantment: ['Darkest Hour', 'Rancor', 'Oblivion Ring', 'Curiosity'],
            planeswalker: ['Jace, the Mind Sculptor', 'Liliana of the Veil', 'Chandra, Torch of Defiance'],
            battle: ['Invasion of Dominaria', 'Invasion of Tarkir', 'Invasion of Kamigawa']
        };

        this.cardData = {
            lands: 3,
            creatures: 3,
            artifacts: 2,
            enchantments: 1,
            planeswalkers: 1,
            battles: 1
        };

        this.initializeElements();
        this.initializeEvents();
        this.renderField();
        this.updateFieldStats();
    }

    initializeElements() {
        // Containers de cartas
        this.landsContainer = document.getElementById('opponent-lands-cards');
        this.creaturesContainer = document.getElementById('opponent-creatures-cards');
        this.artifactsContainer = document.getElementById('opponent-artifacts-cards');
        this.enchantmentsContainer = document.getElementById('opponent-enchantments-cards');
        this.planeswalkersContainer = document.getElementById('opponent-planeswalkers-cards');
        this.battlesContainer = document.getElementById('opponent-battles-cards');

        // Elementos de status
        this.fieldTotalEl = document.getElementById('opponent-field-total');
        this.visibleCardsEl = document.getElementById('opponent-visible-cards');
        this.tappedCardsEl = document.getElementById('opponent-tapped-cards');

        // Modal
        this.fieldModal = document.getElementById('field-card-modal');
        this.modalCloseBtn = document.getElementById('field-modal-close');
        this.modalImage = document.getElementById('field-modal-image');
        this.modalCardName = document.getElementById('field-modal-card-name');
        this.modalCardType = document.getElementById('field-modal-card-type');
        this.modalCardText = document.getElementById('field-modal-card-text');
    }

    initializeEvents() {
        // Fechar modal
        this.modalCloseBtn.addEventListener('click', () => this.closeModal());
        this.fieldModal.addEventListener('click', (e) => {
            if (e.target === this.fieldModal) this.closeModal();
        });

        // Tecla ESC para fechar modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.fieldModal.classList.contains('active')) {
                this.closeModal();
            }
        });
    }

    renderField() {
        this.renderCards('land', this.cardData.lands, this.landsContainer);
        this.renderCards('creature', this.cardData.creatures, this.creaturesContainer);
        this.renderCards('artifact', this.cardData.artifacts, this.artifactsContainer);
        this.renderCards('enchantment', this.cardData.enchantments, this.enchantmentsContainer);
        this.renderCards('planeswalker', this.cardData.planeswalkers, this.planeswalkersContainer);
        this.renderCards('battle', this.cardData.battles, this.battlesContainer);
    }

    renderCards(type, count, container) {
        container.innerHTML = '';

        if (count === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-area';
            emptyDiv.innerHTML = `
                <i class="fas fa-${this.getIconForType(type)}"></i>
                <span>Sem ${type}s</span>
            `;
            container.appendChild(emptyDiv);
            return;
        }

        for (let i = 0; i < count; i++) {
            const card = this.createCard(type, i);
            container.appendChild(card);
        }
    }

    createCard(type, index) {
        const card = document.createElement('div');
        card.className = `field-card ${type}`;
        card.dataset.type = type;
        card.dataset.index = index;
        
        // Aleatoriamente virar algumas cartas
        if (Math.random() > 0.7) {
            card.classList.add('tapped');
        }

        const img = document.createElement('img');
        img.src = this.cardImages[type];
        img.alt = `${type} card`;
        img.loading = 'lazy';

        const name = document.createElement('div');
        name.className = 'card-name';
        name.textContent = this.cardNames[type][index % this.cardNames[type].length];

        // Contador de cartas (para múltiplas do mesmo tipo)
        const count = document.createElement('div');
        count.className = 'card-count';
        count.textContent = index + 1;

        card.appendChild(img);
        card.appendChild(name);
        card.appendChild(count);

        // Eventos
        card.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectCard(card);
        });

        card.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.toggleTap(card);
        });

        card.addEventListener('dblclick', () => {
            this.showCardDetails(type, index);
        });

        return card;
    }

    getIconForType(type) {
        const icons = {
            land: 'mountain',
            creature: 'dragon',
            artifact: 'cog',
            enchantment: 'scroll',
            planeswalker: 'user-astronaut',
            battle: 'shield-alt'
        };
        return icons[type] || 'question-circle';
    }

    selectCard(card) {
        // Desselecionar todas as cartas
        document.querySelectorAll('.field-card.selected').forEach(c => {
            c.classList.remove('selected');
            c.style.borderColor = '';
        });

        // Selecionar nova carta
        card.classList.add('selected');
        card.style.borderColor = '#ffd700';

        console.log(`Carta selecionada: ${card.dataset.type} ${parseInt(card.dataset.index) + 1}`);
    }

    toggleTap(card) {
        card.classList.toggle('tapped');
        this.updateFieldStats();
        
        const action = card.classList.contains('tapped') ? 'virada' : 'desvirada';
        console.log(`Carta ${action}: ${card.dataset.type} ${parseInt(card.dataset.index) + 1}`);
    }

    showCardDetails(type, index) {
        const cardName = this.cardNames[type][index % this.cardNames[type].length];
        
        this.modalImage.src = this.cardImages[type];
        this.modalCardName.textContent = cardName;
        this.modalCardType.textContent = this.getCardTypeText(type);
        this.modalCardText.textContent = this.getCardText(type, index);

        this.fieldModal.classList.add('active');
    }

    getCardTypeText(type) {
        const typeTexts = {
            land: 'Terreno',
            creature: 'Criatura',
            artifact: 'Artefato',
            enchantment: 'Encantamento',
            planeswalker: 'Planeswalker',
            battle: 'Batalha'
        };
        return typeTexts[type] || 'Carta';
    }

    getCardText(type, index) {
        const texts = {
            land: {
                0: 'Glacial Fortress entra no campo de batalha virado a menos que você controle uma Ilha ou um Planície. {T}: Adicione {W} ou {U}.',
                1: '{T}: Adicione {R}.',
                2: '{T}: Adicione {U}.'
            },
            creature: {
                0: '{T}: Crie uma ficha que seja uma cópia de outra criatura alvo que você controla, exceto que ela tem ímpeto. Sacrifique-a no início da próxima etapa final.',
                1: 'Ímpeto. Toda vez que Goblin Guide ataca, o jogador defensor revela o card do topo de seu grimório. Se for um terreno, aquele jogador o coloca no campo de batalha.',
                2: 'O poder e a resistência de Tarmogoyf são cada um igual ao número de tipos de card entre os cards em todos os cemitérios.'
            },
            artifact: {
                0: 'No início do combate em seu turno, crie uma ficha que seja uma cópia da criatura equipada, exceto que a ficha não é lendária e ganha ímpeto. A ficha ganha uma ficha +1/+1. Equipar {5}',
                1: '{T}: Adicione {2}.'
            },
            enchantment: {
                0: 'Todas as criaturas são pretas.',
                1: 'Encantar criatura. A criatura encantada recebe +2/+0 e tem atropelar.'
            },
            planeswalker: {
                0: '+2: Olhe os três cards do topo do grimório de qualquer jogador. Você pode colocar um deles no fundo daquele grimório.\n0: Compre três cards.\n-1: Devolva uma criatura alvo para a mão de seu dono.\n-12: Exile todos os cards do grimório de um jogador alvo e, em seguida, aquele jogador embaralha a mão no próprio grimório.'
            },
            battle: {
                0: 'Quando esta Batalha entra no campo de batalha, para cada oponente, exile até uma criatura alvo que aquele oponente controla.\nDefenda {7}: Quando o último marcador de defesa for removido desta batalha, exile-a, depois devolva os cards exilados com ela ao campo de batalha sob seu controle.'
            }
        };

        return texts[type]?.[index] || 'Texto da carta não disponível.';
    }

    closeModal() {
        this.fieldModal.classList.remove('active');
    }

    updateFieldStats() {
        const totalCards = Object.values(this.cardData).reduce((a, b) => a + b, 0);
        const visibleCards = totalCards; // Todas as cartas estão visíveis
        const tappedCards = document.querySelectorAll('.field-card.tapped').length;

        this.fieldTotalEl.textContent = totalCards;
        this.visibleCardsEl.textContent = visibleCards;
        this.tappedCardsEl.textContent = tappedCards;
    }

    // Métodos para modificar o campo
    addCard(type) {
        if (this.cardData[type] !== undefined) {
            this.cardData[type]++;
            this.renderField();
            this.updateFieldStats();
            console.log(`Carta ${type} adicionada ao campo do oponente.`);
        }
    }

    removeCard(type) {
        if (this.cardData[type] > 0) {
            this.cardData[type]--;
            this.renderField();
            this.updateFieldStats();
            console.log(`Carta ${type} removida do campo do oponente.`);
        }
    }

    // Simular um estado de jogo
    simulateGameState(state) {
        this.cardData = { ...state };
        this.renderField();
        this.updateFieldStats();
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.opponentField = new OpponentField();
    
    // Exemplo: Simular um estado de jogo específico
    window.opponentField.simulateGameState({
        lands: 3,
        creatures: 3,
        artifacts: 2,
        enchantments: 1,
        planeswalkers: 1,
        battles: 1
    });
});

class PlayerField {
    constructor() {
        this.cardImages = {
            land: 'https://cards.scryfall.io/normal/front/2/0/20638659-bd94-45b3-b5c6-6c6fc8e8e93c.jpg?1562638458',
            creature: 'https://cards.scryfall.io/normal/front/0/b/0b5a9827-8cdf-4e3b-91d3-411eeda6870f.jpg?1562826179',
            artifact: 'https://cards.scryfall.io/normal/front/3/1/312e7e5d-30c0-4c75-ba5d-b3907c87fb6e.jpg?1562741254',
            enchantment: 'https://cards.scryfall.io/normal/front/6/f/6fc6c550-8f9d-4e5d-8892-9e6bfe8c14eb.jpg?1562233394',
            planeswalker: 'https://cards.scryfall.io/normal/front/b/4/b4505c8d-2c6b-4b8b-8f2d-88ab5a8b3c89.jpg?1562847228',
            battle: 'https://cards.scryfall.io/normal/front/6/6/665b9a8e-df80-4a79-9c36-68694a87f14e.jpg?1684340679'
        };

        this.cardNames = {
            land: ['Floresta', 'Ilha', 'Montanha', 'Pântano', 'Planície', 'Templo do Mistério'],
            creature: ['Llanowar Elves', 'Serra Angel', 'Grizzly Bears', 'Counterspell Mage'],
            artifact: ['Cálice da Vida', 'Anel Solar', 'Botas Velozes', 'Manto do Viajante'],
            enchantment: ['Bênção da Aurora', 'Círculo de Proteção', 'Aura de Vigor', 'Vínculo com a Natureza'],
            planeswalker: ['Ajani, o Protetor', 'Chandra, Chama Jovem', 'Nissa, Mestra das Terras'],
            battle: ['Invasão de Ravnica', 'Invasão de Zendikar', 'Invasão de Innistrad']
        };

        this.cardData = {
            lands: 2,
            creatures: 1,
            artifacts: 5,
            enchantments: 2,
            planeswalkers: 0,
            battles: 0
        };

        this.manaPool = {
            white: 2,
            blue: 3,
            black: 1,
            red: 2,
            green: 0,
            colorless: 1
        };

        this.handSize = 7;
        this.selectedCard = null;

        this.initializeElements();
        this.initializeEvents();
        this.renderField();
        this.updateFieldStats();
    }

    initializeElements() {
        // Containers de cartas
        this.landsContainer = document.getElementById('player-lands-cards');
        this.creaturesContainer = document.getElementById('player-creatures-cards');
        this.artifactsContainer = document.getElementById('player-artifacts-cards');
        this.enchantmentsContainer = document.getElementById('player-enchantments-cards');
        this.planeswalkersContainer = document.getElementById('player-planeswalkers-cards');
        this.battlesContainer = document.getElementById('player-battles-cards');

        // Elementos de status
        this.fieldTotalEl = document.getElementById('player-field-total');
        this.handSizeEl = document.getElementById('player-hand-size');
        this.tappedCardsEl = document.getElementById('player-tapped-cards');
        this.totalManaEl = document.getElementById('player-total-mana');
        this.hasteCountEl = document.getElementById('player-haste-count');
        this.protectionCountEl = document.getElementById('player-protection-count');
        this.vigilanceCountEl = document.getElementById('player-vigilance-count');

        // Botões de ação
        this.tapBtn = document.getElementById('player-tap-btn');
        this.attackBtn = document.getElementById('player-attack-btn');
        this.blockBtn = document.getElementById('player-block-btn');
        this.sacrificeBtn = document.getElementById('player-sacrifice-btn');

        // Modal
        this.playerModal = document.getElementById('player-card-modal');
        this.modalCloseBtn = document.getElementById('player-modal-close');
        this.modalImage = document.getElementById('player-modal-image');
        this.modalCardName = document.getElementById('player-modal-card-name');
        this.modalCardType = document.getElementById('player-modal-card-type');
        this.modalCardText = document.getElementById('player-modal-card-text');
        this.modalCastBtn = document.getElementById('modal-cast-btn');
        this.modalTapBtn = document.getElementById('modal-tap-btn');
        this.modalCloseModalBtn = document.getElementById('modal-close-btn');

        // Cristais de mana
        this.manaCrystals = document.querySelectorAll('.mana-crystal');
    }

    initializeEvents() {
        // Botões de ação
        this.tapBtn.addEventListener('click', () => this.tapSelectedCard());
        this.attackBtn.addEventListener('click', () => this.attackWithSelected());
        this.blockBtn.addEventListener('click', () => this.blockWithSelected());
        this.sacrificeBtn.addEventListener('click', () => this.sacrificeSelected());

        // Modal
        this.modalCloseBtn.addEventListener('click', () => this.closeModal());
        this.modalCloseModalBtn.addEventListener('click', () => this.closeModal());
        this.playerModal.addEventListener('click', (e) => {
            if (e.target === this.playerModal) this.closeModal();
        });

        // Botões do modal
        this.modalCastBtn.addEventListener('click', () => this.castFromModal());
        this.modalTapBtn.addEventListener('click', () => this.tapFromModal());

        // Cristais de mana
        this.manaCrystals.forEach(crystal => {
            crystal.addEventListener('click', () => this.useMana(crystal));
        });

        // Teclas de atalho
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.playerModal.classList.contains('active')) {
                this.closeModal();
            }
            if (e.key === 't' || e.key === 'T') {
                if (this.selectedCard) this.tapSelectedCard();
            }
        });
    }

    renderField() {
        this.renderCards('land', this.cardData.lands, this.landsContainer);
        this.renderCards('creature', this.cardData.creatures, this.creaturesContainer);
        this.renderCards('artifact', this.cardData.artifacts, this.artifactsContainer);
        this.renderCards('enchantment', this.cardData.enchantments, this.enchantmentsContainer);
        this.renderCards('planeswalker', this.cardData.planeswalkers, this.planeswalkersContainer);
        this.renderCards('battle', this.cardData.battles, this.battlesContainer);
    }

    renderCards(type, count, container) {
        container.innerHTML = '';

        if (count === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'player-empty-area';
            emptyDiv.innerHTML = `
                <i class="fas fa-${this.getIconForType(type)}"></i>
                <span>Sem ${type}s</span>
            `;
            container.appendChild(emptyDiv);
            return;
        }

        for (let i = 0; i < count; i++) {
            const card = this.createCard(type, i);
            container.appendChild(card);
        }
    }

    createCard(type, index) {
        const card = document.createElement('div');
        card.className = `player-field-card ${type}`;
        card.dataset.type = type;
        card.dataset.index = index;
        
        // Aleatoriamente marcar algumas cartas como "jogáveis"
        if (Math.random() > 0.5 && (type === 'land' || type === 'creature')) {
            card.classList.add('playable');
        }

        const img = document.createElement('img');
        img.src = this.cardImages[type];
        img.alt = `${type} card`;
        img.loading = 'lazy';

        const name = document.createElement('div');
        name.className = 'player-card-name';
        name.textContent = this.cardNames[type][index % this.cardNames[type].length];

        // Contador de cartas
        const count = document.createElement('div');
        count.className = 'player-card-count';
        count.textContent = index + 1;

        card.appendChild(img);
        card.appendChild(name);
        card.appendChild(count);

        // Eventos
        card.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectCard(card);
        });

        card.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.tapCard(card);
        });

        card.addEventListener('dblclick', () => {
            this.showCardDetails(type, index);
        });

        return card;
    }

    getIconForType(type) {
        const icons = {
            land: 'mountain',
            creature: 'dragon',
            artifact: 'cog',
            enchantment: 'scroll',
            planeswalker: 'user-astronaut',
            battle: 'shield-alt'
        };
        return icons[type] || 'question-circle';
    }

    selectCard(card) {
        // Desselecionar todas as cartas
        document.querySelectorAll('.player-field-card.selected').forEach(c => {
            c.classList.remove('selected');
        });

        // Selecionar nova carta
        card.classList.add('selected');
        this.selectedCard = card;

        console.log(`Carta selecionada: ${card.dataset.type} ${parseInt(card.dataset.index) + 1}`);
    }

    tapCard(card) {
        card.classList.toggle('tapped');
        this.updateFieldStats();
        
        const action = card.classList.contains('tapped') ? 'virada' : 'desvirada';
        console.log(`Carta ${action}: ${card.dataset.type} ${parseInt(card.dataset.index) + 1}`);
    }

    tapSelectedCard() {
        if (this.selectedCard) {
            this.tapCard(this.selectedCard);
        } else {
            alert('Selecione uma carta primeiro.');
        }
    }

    attackWithSelected() {
        if (!this.selectedCard) {
            alert('Selecione uma criatura para atacar.');
            return;
        }

        if (this.selectedCard.dataset.type !== 'creature') {
            alert('Apenas criaturas podem atacar.');
            return;
        }

        if (this.selectedCard.classList.contains('tapped')) {
            alert('Criatura virada não pode atacar.');
            return;
        }

        this.tapCard(this.selectedCard);
        console.log(`${this.selectedCard.querySelector('.player-card-name').textContent} atacando!`);
    }

    blockWithSelected() {
        if (!this.selectedCard) {
            alert('Selecione uma criatura para bloquear.');
            return;
        }

        if (this.selectedCard.dataset.type !== 'creature') {
            alert('Apenas criaturas podem bloquear.');
            return;
        }

        console.log(`${this.selectedCard.querySelector('.player-card-name').textContent} bloqueando!`);
    }

    sacrificeSelected() {
        if (!this.selectedCard) {
            alert('Selecione uma carta para sacrificar.');
            return;
        }

        const type = this.selectedCard.dataset.type;
        if (this.cardData[type] > 0) {
            this.cardData[type]--;
            this.selectedCard.remove();
            this.selectedCard = null;
            this.updateFieldStats();
            console.log(`Carta ${type} sacrificada.`);
        }
    }

    showCardDetails(type, index) {
        const cardName = this.cardNames[type][index % this.cardNames[type].length];
        
        this.modalImage.src = this.cardImages[type];
        this.modalCardName.textContent = cardName;
        this.modalCardType.textContent = this.getCardTypeText(type);
        this.modalCardText.textContent = this.getCardText(type, index);

        // Configurar botões do modal baseado no tipo
        this.setupModalButtons(type);

        this.playerModal.classList.add('active');
    }

    getCardTypeText(type) {
        const typeTexts = {
            land: 'Terreno',
            creature: 'Criatura',
            artifact: 'Artefato',
            enchantment: 'Encantamento',
            planeswalker: 'Planeswalker',
            battle: 'Batalha'
        };
        return typeTexts[type] || 'Carta';
    }

    getCardText(type, index) {
        const texts = {
            land: {
                0: '{T}: Adicione {G}.',
                1: '{T}: Adicione {U}.',
                2: '{T}: Adicione {R}.',
                3: '{T}: Adicione {B}.',
                4: '{T}: Adicione {W}.',
                5: 'Templo do Mistério entra no campo de batalha virado. {T}: Adicione {G} ou {U}.'
            },
            creature: {
                0: '{T}: Adicione {G}.',
                1: 'Voar, vigilância',
                2: '2/2',
                3: 'Flash. Quando Counterspell Mage entra no campo de batalha, contramágica alvo.'
            },
            artifact: {
                0: '{2}, {T}: Você ganha 2 pontos de vida.',
                1: '{T}: Adicione {2}.',
                2: 'Equipar {0}. A criatura equipada tem ímpeto e recebe +1/+0.',
                3: 'Equipar {2}. A criatura equipada tem proteção contra criaturas.'
            },
            enchantment: {
                0: 'No início de sua manutenção, você ganha 1 ponto de vida.',
                1: '{W}: A próxima vez que uma fonte alvo de sua escolha causaria dano a você neste turno, previna aquele dano.',
                2: 'Encantar criatura. A criatura encantada recebe +2/+2.',
                3: 'Encantar criatura. A criatura encantada tem "{T}: Adicione um mana de qualquer cor."'
            }
        };

        return texts[type]?.[index] || 'Texto da carta não disponível.';
    }

    setupModalButtons(type) {
        // Mostrar/ocultar botões baseado no tipo
        if (type === 'land') {
            this.modalCastBtn.style.display = 'none';
            this.modalTapBtn.textContent = 'Virar para Mana';
        } else if (type === 'creature') {
            this.modalCastBtn.style.display = 'inline-block';
            this.modalCastBtn.textContent = 'Usar Habilidade';
            this.modalTapBtn.textContent = 'Virar/Desvirar';
        } else {
            this.modalCastBtn.style.display = 'none';
            this.modalTapBtn.textContent = 'Virar/Desvirar';
        }
    }

    castFromModal() {
        const type = this.selectedCard?.dataset.type;
        console.log(`Usando habilidade de ${type}...`);
        this.closeModal();
    }

    tapFromModal() {
        if (this.selectedCard) {
            this.tapCard(this.selectedCard);
        }
        this.closeModal();
    }

    closeModal() {
        this.playerModal.classList.remove('active');
    }

    useMana(crystal) {
        const color = crystal.className.split(' ')[1].replace('mana-', '');
        
        if (this.manaPool[color] > 0) {
            this.manaPool[color]--;
            this.updateManaDisplay();
            console.log(`Usou 1 mana ${color}`);
        } else {
            console.log(`Sem mana ${color} disponível.`);
        }
    }

    updateManaDisplay() {
        this.manaCrystals.forEach(crystal => {
            const color = crystal.className.split(' ')[1].replace('mana-', '');
            const count = this.manaPool[color];
            crystal.dataset.count = count;
            
            // Desabilitar visualmente se não tiver mana
            if (count === 0) {
                crystal.style.opacity = '0.5';
                crystal.style.cursor = 'not-allowed';
            } else {
                crystal.style.opacity = '1';
                crystal.style.cursor = 'pointer';
            }
        });

        const totalMana = Object.values(this.manaPool).reduce((a, b) => a + b, 0);
        this.totalManaEl.textContent = totalMana;
    }

    updateFieldStats() {
        const totalCards = Object.values(this.cardData).reduce((a, b) => a + b, 0);
        const tappedCards = document.querySelectorAll('.player-field-card.tapped').length;
        const totalMana = Object.values(this.manaPool).reduce((a, b) => a + b, 0);

        // Contar habilidades
        const hasteCards = document.querySelectorAll('.player-field-card.creature.playable').length;
        const protectionCards = document.querySelectorAll('.player-field-card.creature.selected').length;
        const vigilanceCards = Math.floor(Math.random() * 3); // Simulado

        this.fieldTotalEl.textContent = totalCards;
        this.handSizeEl.textContent = this.handSize;
        this.tappedCardsEl.textContent = tappedCards;
        this.totalManaEl.textContent = totalMana;
        this.hasteCountEl.textContent = hasteCards;
        this.protectionCountEl.textContent = protectionCards;
        this.vigilanceCountEl.textContent = vigilanceCards;

        this.updateManaDisplay();
    }

    // Métodos para modificar o campo
    addCard(type) {
        if (this.cardData[type] !== undefined) {
            this.cardData[type]++;
            this.renderField();
            this.updateFieldStats();
            console.log(`Carta ${type} adicionada ao seu campo.`);
        }
    }

    removeCard(type) {
        if (this.cardData[type] > 0) {
            this.cardData[type]--;
            this.renderField();
            this.updateFieldStats();
            console.log(`Carta ${type} removida do seu campo.`);
        }
    }

    addMana(color, amount = 1) {
        if (this.manaPool[color] !== undefined) {
            this.manaPool[color] += amount;
            this.updateFieldStats();
            console.log(`Adicionado ${amount} mana ${color}.`);
        }
    }

    // Simular um estado de jogo
    simulateGameState(state) {
        this.cardData = { ...state };
        this.renderField();
        this.updateFieldStats();
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.playerField = new PlayerField();
    
    // Exemplo: Simular um estado de jogo específico
    window.playerField.simulateGameState({
        lands: 2,
        creatures: 1,
        artifacts: 5,
        enchantments: 2,
        planeswalkers: 0,
        battles: 0
    });
});