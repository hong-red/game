const RPG = {
  stats: { insight: 10, courage: 10, sanity: 100 },
  inventory: [],
  maxSanity: 100,
  
  init(insight, courage) {
    this.stats.insight = insight;
    this.stats.courage = courage;
    this.stats.sanity = this.maxSanity;
    this.inventory = [];
  },
  
  addItem(item) {
    if (!this.inventory.includes(item)) {
      this.inventory.push(item);
    }
  },
  
  removeItem(item) {
    const idx = this.inventory.indexOf(item);
    if (idx > -1) this.inventory.splice(idx, 1);
  },
  
  hasItem(item) {
    return this.inventory.includes(item);
  },
  
  checkInsight(dc) {
    const roll = Math.floor(Math.random() * 20) + 1 + this.stats.insight;
    return roll >= dc;
  },
  
  checkCourage(dc) {
    const roll = Math.floor(Math.random() * 20) + 1 + this.stats.courage;
    return roll >= dc;
  },
  
  loseSanity(amount) {
    this.stats.sanity = Math.max(0, this.stats.sanity - amount);
    if (this.stats.sanity <= 0) {
      this.triggerInsanity();
    }
    return this.stats.sanity;
  },
  
  gainSanity(amount) {
    this.stats.sanity = Math.min(this.maxSanity, this.stats.sanity + amount);
    return this.stats.sanity;
  },
  
  triggerInsanity() {
    if (window.rpgInsanityCallback) {
      window.rpgInsanityCallback();
    }
  },
  
  getSanityLevel() {
    if (this.stats.sanity > 70) return 'normal';
    if (this.stats.sanity > 40) return 'low';
    if (this.stats.sanity > 10) return 'critical';
    return 'insane';
  },
  
  saveEnding(caseId, endingId) {
    const archive = this.getArchive();
    if (!archive[caseId]) {
      archive[caseId] = [];
    }
    if (!archive[caseId].includes(endingId)) {
      archive[caseId].push(endingId);
      localStorage.setItem('game_archive', JSON.stringify(archive));
    }
    return archive;
  },
  
  getArchive() {
    const saved = localStorage.getItem('game_archive');
    return saved ? JSON.parse(saved) : {};
  },
  
  getCaseEndings(caseId) {
    const archive = this.getArchive();
    return archive[caseId] || [];
  },
  
  clearArchive() {
    localStorage.removeItem('game_archive');
  },
  
  getProgress() {
    const archive = this.getArchive();
    const cases = ['case01', 'case02', 'case03', 'case04', 'case05'];
    let completed = 0;
    let totalEndings = 0;
    let trueEndings = 0;
    
    const trueEndingMap = {
      case01: 'linxiao',
      case02: 'true',
      case03: 'true',
      case04: 'true',
      case05: 'true'
    };
    
    cases.forEach(caseId => {
      const endings = archive[caseId] || [];
      if (endings.length > 0) completed++;
      totalEndings += endings.length;
      if (endings.includes(trueEndingMap[caseId])) trueEndings++;
    });
    
    return {
      completedCases: completed,
      totalCases: 5,
      totalEndings: totalEndings,
      trueEndings: trueEndings,
      allTrueEndings: trueEndings === 5
    };
  }
};