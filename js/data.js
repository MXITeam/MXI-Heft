/* 由 githubio/tools/paper_numbers.py 从 paper/tables 生成，不要手改。 */
window.PAPER = {
 "main": {
  "held_out": {
   "PPO (FDR proxy)": {
    "SR-MT": 23.8,
    "ND": 43.4,
    "CR": 11.1
   },
   "SuperMimic": {
    "SR-MT": 18.9,
    "ND": 34.3,
    "CR": 10.3
   },
   "Dexify": {
    "SR-MT": 76.1,
    "ND": 77.2,
    "CR": 31.3
   },
   "Heft": {
    "SR-MT": 71.4,
    "ND": 79.1,
    "CR": 53.6
   }
  },
  "seen": {
   "PPO (FDR proxy)": {
    "SR-MT": 26.8,
    "ND": 36.1,
    "CR": 10.4
   },
   "SuperMimic": {
    "SR-MT": 18.0,
    "ND": 29.7,
    "CR": 9.2
   },
   "Dexify": {
    "SR-MT": 82.6,
    "ND": 81.9,
    "CR": 33.6
   },
   "Heft": {
    "SR-MT": 80.4,
    "ND": 84.3,
    "CR": 61.2
   }
  }
 },
 "regimes": {
  "held_out": {
   "PPO (FDR proxy)": {
    "in_hand": {
     "SR-MT": 0.0,
     "ND": 77.1,
     "CR": 0.0
    },
    "transport": {
     "SR-MT": 29.3,
     "ND": 35.6,
     "CR": 13.7
    }
   },
   "SuperMimic": {
    "in_hand": {
     "SR-MT": 0.0,
     "ND": 27.0,
     "CR": 0.0
    },
    "transport": {
     "SR-MT": 23.3,
     "ND": 36.0,
     "CR": 12.6
    }
   },
   "Dexify": {
    "in_hand": {
     "SR-MT": 31.7,
     "ND": 41.6,
     "CR": 4.1
    },
    "transport": {
     "SR-MT": 86.3,
     "ND": 85.4,
     "CR": 37.6
    }
   },
   "Heft": {
    "in_hand": {
     "SR-MT": 42.5,
     "ND": 76.3,
     "CR": 33.9
    },
    "transport": {
     "SR-MT": 78.1,
     "ND": 79.7,
     "CR": 58.1
    }
   }
  },
  "seen": {
   "PPO (FDR proxy)": {
    "in_hand": {
     "SR-MT": 0.0,
     "ND": 75.3,
     "CR": 0.0
    },
    "transport": {
     "SR-MT": 29.4,
     "ND": 32.3,
     "CR": 11.4
    }
   },
   "SuperMimic": {
    "in_hand": {
     "SR-MT": 0.0,
     "ND": 25.3,
     "CR": 0.0
    },
    "transport": {
     "SR-MT": 19.7,
     "ND": 30.1,
     "CR": 10.0
    }
   },
   "Dexify": {
    "in_hand": {
     "SR-MT": 29.4,
     "ND": 35.7,
     "CR": 3.2
    },
    "transport": {
     "SR-MT": 87.7,
     "ND": 86.3,
     "CR": 36.5
    }
   },
   "Heft": {
    "in_hand": {
     "SR-MT": 37.9,
     "ND": 72.6,
     "CR": 32.4
    },
    "transport": {
     "SR-MT": 84.5,
     "ND": 85.4,
     "CR": 64.0
    }
   }
  }
 },
 "accuracy": {
  "all": {
   "n": 939,
   "Dexify": {
    "b3": 71.8,
    "b2": 51.4,
    "med_mm": 16.2,
    "auc10": 73.9
   },
   "Heft": {
    "b3": 66.7,
    "b2": 61.4,
    "med_mm": 6.9,
    "auc10": 80.5
   }
  },
  "in_hand": {
   "n": 176,
   "Dexify": {
    "b3": 28.3,
    "b2": 5.1,
    "med_mm": 20.8,
    "auc10": 49.8
   },
   "Heft": {
    "b3": 41.7,
    "b2": 25.4,
    "med_mm": 9.0,
    "auc10": 73.5
   }
  },
  "transport": {
   "n": 763,
   "Dexify": {
    "b3": 81.8,
    "b2": 62.1,
    "med_mm": 15.4,
    "auc10": 79.5
   },
   "Heft": {
    "b3": 72.4,
    "b2": 69.8,
    "med_mm": 6.4,
    "auc10": 82.1
   }
  }
 },
 "followcmd": [
  {
   "refs": "Held-out, all",
   "SR-MT": 71.4,
   "SR-MT_forced": 64.2,
   "SR-MT_delta": -7.2,
   "ND": 79.1,
   "ND_forced": 74.9,
   "ND_delta": -4.2,
   "CR": 53.6,
   "CR_forced": 48.8,
   "CR_delta": -4.8
  },
  {
   "refs": "Held-out, in-hand",
   "SR-MT": 42.5,
   "SR-MT_forced": 6.7,
   "SR-MT_delta": -35.8,
   "ND": 76.3,
   "ND_forced": 55.0,
   "ND_delta": -21.3,
   "CR": 33.9,
   "CR_forced": 9.7,
   "CR_delta": -24.3
  },
  {
   "refs": "Held-out, transport",
   "SR-MT": 78.1,
   "SR-MT_forced": 77.5,
   "SR-MT_delta": -0.6,
   "ND": 79.7,
   "ND_forced": 79.5,
   "ND_delta": -0.2,
   "CR": 58.1,
   "CR_forced": 57.9,
   "CR_delta": -0.2
  },
  {
   "refs": "Seen, in-hand",
   "SR-MT": 37.9,
   "SR-MT_forced": 5.0,
   "SR-MT_delta": -33.0,
   "ND": 72.6,
   "ND_forced": 47.2,
   "ND_delta": -25.4,
   "CR": 32.4,
   "CR_forced": 8.2,
   "CR_delta": -24.2
  },
  {
   "refs": "Seen, transport",
   "SR-MT": 84.5,
   "SR-MT_forced": 83.8,
   "SR-MT_delta": -0.7,
   "ND": 85.4,
   "ND_forced": 84.5,
   "ND_delta": -0.9,
   "CR": 64.0,
   "CR_forced": 62.9,
   "CR_delta": -1.1
  }
 ],
 "nofinger": {
  "all": {
   "n": 930,
   "SR-MT": {
    "Dexify": {
     "full": 76.1,
     "none": 59.7
    },
    "Heft": {
     "full": 71.4,
     "none": 58.7,
     "first": 55.0
    }
   },
   "ND": {
    "Dexify": {
     "full": 77.2,
     "none": 65.3
    },
    "Heft": {
     "full": 79.1,
     "none": 65.8,
     "first": 60.1
    }
   },
   "CR": {
    "Dexify": {
     "full": 31.3,
     "none": 12.5
    },
    "Heft": {
     "full": 53.6,
     "none": 38.6,
     "first": 32.3
    }
   }
  },
  "in_hand": {
   "n": 176,
   "SR-MT": {
    "Dexify": {
     "full": 31.7,
     "none": 11.9
    },
    "Heft": {
     "full": 42.5,
     "none": 39.5,
     "first": 35.2
    }
   },
   "ND": {
    "Dexify": {
     "full": 41.6,
     "none": 35.5
    },
    "Heft": {
     "full": 76.3,
     "none": 74.6,
     "first": 78.5
    }
   },
   "CR": {
    "Dexify": {
     "full": 4.1,
     "none": 0.8
    },
    "Heft": {
     "full": 33.9,
     "none": 30.4,
     "first": 25.6
    }
   }
  },
  "transport": {
   "n": 754,
   "SR-MT": {
    "Dexify": {
     "full": 86.3,
     "none": 70.8
    },
    "Heft": {
     "full": 78.1,
     "none": 63.2,
     "first": 59.6
    }
   },
   "ND": {
    "Dexify": {
     "full": 85.4,
     "none": 72.3
    },
    "Heft": {
     "full": 79.7,
     "none": 63.7,
     "first": 55.8
    }
   },
   "CR": {
    "Dexify": {
     "full": 37.6,
     "none": 15.2
    },
    "Heft": {
     "full": 58.1,
     "none": 40.5,
     "first": 33.9
    }
   }
  }
 },
 "chunked": [
  {
   "method": "Heft",
   "every_step": true,
   "noisy": false,
   "state": "every step, noise-free",
   "SR-MT": 71.4,
   "ND": 79.1,
   "CR": 53.6,
   "CR_in_hand": 33.9
  },
  {
   "method": "Heft",
   "every_step": false,
   "noisy": false,
   "state": "every 16–50 steps, noise-free",
   "SR-MT": 32.9,
   "ND": 40.4,
   "CR": 12.3,
   "CR_in_hand": 0.0
  },
  {
   "method": "Heft",
   "every_step": true,
   "noisy": true,
   "state": "every step, noisy",
   "SR-MT": 33.3,
   "ND": 42.3,
   "CR": 10.0,
   "CR_in_hand": 1.6
  },
  {
   "method": "Heft",
   "every_step": false,
   "noisy": true,
   "state": "every 16–50 steps, noisy",
   "SR-MT": 25.5,
   "ND": 36.8,
   "CR": 8.2,
   "CR_in_hand": 0.0
  },
  {
   "method": "Heft-C",
   "every_step": true,
   "noisy": false,
   "state": "every step, noise-free",
   "SR-MT": 65.3,
   "ND": 75.2,
   "CR": 39.4,
   "CR_in_hand": 15.6
  },
  {
   "method": "Heft-C",
   "every_step": false,
   "noisy": false,
   "state": "every 16–50 steps, noise-free",
   "SR-MT": 61.9,
   "ND": 74.4,
   "CR": 34.2,
   "CR_in_hand": 7.8
  },
  {
   "method": "Heft-C",
   "every_step": true,
   "noisy": true,
   "state": "every step, noisy",
   "SR-MT": 62.9,
   "ND": 72.7,
   "CR": 35.4,
   "CR_in_hand": 8.5
  },
  {
   "method": "Heft-C",
   "every_step": false,
   "noisy": true,
   "state": "every 16–50 steps, noisy",
   "SR-MT": 60.5,
   "ND": 73.7,
   "CR": 31.4,
   "CR_in_hand": 4.2
  }
 ],
 "perturb": [
  {
   "condition": "Nominal",
   "method": "Heft",
   "all": {
    "SR-MT": 71.4,
    "ND": 79.1,
    "CR": 53.6
   },
   "in_hand": {
    "SR-MT": 42.5,
    "ND": 76.3,
    "CR": 33.9
   },
   "transport": {
    "SR-MT": 78.1,
    "ND": 79.7,
    "CR": 58.1
   }
  },
  {
   "condition": "Nominal",
   "method": "Heft, touch off",
   "all": {
    "SR-MT": 67.2,
    "ND": 79.2,
    "CR": 46.3
   },
   "in_hand": {
    "SR-MT": 25.1,
    "ND": 86.5,
    "CR": 18.2
   },
   "transport": {
    "SR-MT": 76.9,
    "ND": 77.5,
    "CR": 52.8
   }
  },
  {
   "condition": "Nominal",
   "method": "Dexify",
   "all": {
    "SR-MT": 76.1,
    "ND": 77.2,
    "CR": 31.3
   },
   "in_hand": {
    "SR-MT": 31.7,
    "ND": 41.6,
    "CR": 4.1
   },
   "transport": {
    "SR-MT": 86.3,
    "ND": 85.4,
    "CR": 37.6
   }
  },
  {
   "condition": "Mass ×1.5",
   "method": "Heft",
   "all": {
    "SR-MT": 71.9,
    "ND": 78.9,
    "CR": 53.4
   },
   "in_hand": {
    "SR-MT": 46.1,
    "ND": 80.3,
    "CR": 37.6
   },
   "transport": {
    "SR-MT": 77.9,
    "ND": 78.5,
    "CR": 57.1
   }
  },
  {
   "condition": "Mass ×1.5",
   "method": "Heft, touch off",
   "all": {
    "SR-MT": 67.1,
    "ND": 78.0,
    "CR": 45.7
   },
   "in_hand": {
    "SR-MT": 27.5,
    "ND": 88.6,
    "CR": 20.6
   },
   "transport": {
    "SR-MT": 76.3,
    "ND": 75.6,
    "CR": 51.5
   }
  },
  {
   "condition": "Mass ×1.5",
   "method": "Dexify",
   "all": {
    "SR-MT": 77.7,
    "ND": 78.3,
    "CR": 33.6
   },
   "in_hand": {
    "SR-MT": 39.2,
    "ND": 50.5,
    "CR": 5.7
   },
   "transport": {
    "SR-MT": 86.5,
    "ND": 84.7,
    "CR": 40.0
   }
  },
  {
   "condition": "Friction ×0.5",
   "method": "Heft",
   "all": {
    "SR-MT": 64.3,
    "ND": 70.8,
    "CR": 48.8
   },
   "in_hand": {
    "SR-MT": 24.2,
    "ND": 58.2,
    "CR": 17.4
   },
   "transport": {
    "SR-MT": 73.5,
    "ND": 73.7,
    "CR": 56.0
   }
  },
  {
   "condition": "Friction ×0.5",
   "method": "Heft, touch off",
   "all": {
    "SR-MT": 62.9,
    "ND": 72.4,
    "CR": 44.7
   },
   "in_hand": {
    "SR-MT": 16.9,
    "ND": 71.3,
    "CR": 11.9
   },
   "transport": {
    "SR-MT": 73.6,
    "ND": 72.7,
    "CR": 52.2
   }
  },
  {
   "condition": "Friction ×0.5",
   "method": "Dexify",
   "all": {
    "SR-MT": 63.1,
    "ND": 63.7,
    "CR": 27.4
   },
   "in_hand": {
    "SR-MT": 9.8,
    "ND": 18.8,
    "CR": 1.5
   },
   "transport": {
    "SR-MT": 75.5,
    "ND": 74.1,
    "CR": 33.3
   }
  },
  {
   "condition": "Training noise",
   "method": "Heft",
   "all": {
    "SR-MT": 71.3,
    "ND": 79.3,
    "CR": 53.3
   },
   "in_hand": {
    "SR-MT": 41.0,
    "ND": 76.1,
    "CR": 32.7
   },
   "transport": {
    "SR-MT": 78.3,
    "ND": 80.1,
    "CR": 58.0
   }
  },
  {
   "condition": "Training noise",
   "method": "Heft, touch off",
   "all": {
    "SR-MT": 66.8,
    "ND": 78.8,
    "CR": 45.8
   },
   "in_hand": {
    "SR-MT": 23.3,
    "ND": 85.8,
    "CR": 17.0
   },
   "transport": {
    "SR-MT": 76.9,
    "ND": 77.1,
    "CR": 52.4
   }
  },
  {
   "condition": "Training noise",
   "method": "Dexify",
   "all": {
    "SR-MT": 76.4,
    "ND": 77.2,
    "CR": 31.5
   },
   "in_hand": {
    "SR-MT": 31.9,
    "ND": 40.8,
    "CR": 4.0
   },
   "transport": {
    "SR-MT": 86.7,
    "ND": 85.6,
    "CR": 37.9
   }
  },
  {
   "condition": "Perception noise",
   "method": "Heft",
   "all": {
    "SR-MT": 50.8,
    "ND": 54.7,
    "CR": 17.9
   },
   "in_hand": {
    "SR-MT": 12.9,
    "ND": 46.4,
    "CR": 0.9
   },
   "transport": {
    "SR-MT": 59.6,
    "ND": 56.6,
    "CR": 21.8
   }
  },
  {
   "condition": "Perception noise",
   "method": "Heft, touch off",
   "all": {
    "SR-MT": 47.3,
    "ND": 52.2,
    "CR": 17.6
   },
   "in_hand": {
    "SR-MT": 9.0,
    "ND": 58.1,
    "CR": 0.5
   },
   "transport": {
    "SR-MT": 56.1,
    "ND": 50.8,
    "CR": 21.6
   }
  },
  {
   "condition": "Perception noise",
   "method": "Dexify",
   "all": {
    "SR-MT": 41.1,
    "ND": 44.4,
    "CR": 10.9
   },
   "in_hand": {
    "SR-MT": 1.3,
    "ND": 16.9,
    "CR": 0.0
   },
   "transport": {
    "SR-MT": 50.3,
    "ND": 50.7,
    "CR": 13.4
   }
  }
 ],
 "ladder": {
  "all": {
   "Heft": [
    71.4,
    66.7,
    61.4,
    53.6
   ],
   "Dexify": [
    76.1,
    71.8,
    51.4,
    31.3
   ]
  },
  "in_hand": {
   "Heft": [
    42.5,
    41.7,
    25.4,
    33.9
   ],
   "Dexify": [
    31.7,
    28.3,
    5.1,
    4.1
   ]
  },
  "transport": {
   "Heft": [
    78.1,
    72.4,
    69.8,
    58.1
   ],
   "Dexify": [
    86.3,
    81.8,
    62.1,
    37.6
   ]
  }
 },
 "intent": [
  {
   "intent": "Full intent",
   "all": 53.6,
   "in_hand": 33.9,
   "transport": 58.1
  },
  {
   "intent": "Forced to follow the command",
   "all": 48.8,
   "in_hand": 9.7,
   "transport": 57.9
  },
  {
   "intent": "No finger trajectory",
   "all": 38.6,
   "in_hand": 30.4,
   "transport": 40.5
  },
  {
   "intent": "Frozen at the first frame",
   "all": 32.3,
   "in_hand": 25.6,
   "transport": 33.9
  }
 ],
 "sources": [
  {
   "source": "DexEngine",
   "clips": 11236,
   "share": 35.21,
   "sampling": 45.19
  },
  {
   "source": "POISE",
   "clips": 10034,
   "share": 31.44,
   "sampling": 12.0
  },
  {
   "source": "Dexify",
   "clips": 6569,
   "share": 20.58,
   "sampling": 26.42
  },
  {
   "source": "DexArena",
   "clips": 1458,
   "share": 4.57,
   "sampling": 5.86
  },
  {
   "source": "OakInk2",
   "clips": 1085,
   "share": 3.4,
   "sampling": 4.36
  },
  {
   "source": "HOT3D, Quest 3",
   "clips": 623,
   "share": 1.95,
   "sampling": 2.51
  },
  {
   "source": "TACO",
   "clips": 454,
   "share": 1.42,
   "sampling": 1.83
  },
  {
   "source": "HOT3D, Aria",
   "clips": 403,
   "share": 1.26,
   "sampling": 1.62
  },
  {
   "source": "DexHOI",
   "clips": 52,
   "share": 0.16,
   "sampling": 0.21
  }
 ],
 "snapshot": {
  "model": "Heft",
  "model_c": "Heft-C",
  "tables_commit": "d2fd8a1 2026-12-28"
 }
};
