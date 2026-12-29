export interface YangshengItem {
  name: string;
  price: string;
  desc: string;
  nameEn: string;
  descEn: string;
}

export interface YangshengCategory {
  id: string;
  name: string;
  nameEn: string;
  items: YangshengItem[];
}

export const yangshengTitle = "养生表";

export const yangshengCategories: YangshengCategory[] = [
  {
    id: 'yishen',
    name: "益肾",
    nameEn: "Kidney Care",
    items: [
      {
        name: "止遗 ",
        price: "5k",
        desc: "（调理因不良信息和不良生活习惯导致的频繁遗精或习惯性遗精。）",
        nameEn: "Stopping Nocturnal Emission",
        descEn: "Regulates frequent or habitual nocturnal emission caused by harmful information and unhealthy lifestyle habits.",
      },
      {
        name: "还阳",
        price: "5k",
        desc: "（疏通下肢经络、调补肾阳、活血益气、安神助眠、改善上热下寒体质）",
        nameEn: "Restoring Yang",
        descEn: "Clears the meridians of the lower limbs, tonifies kidney yang, invigorates blood and qi, calms the spirit and aids sleep, and improves a constitution of heat above and cold below.",
      },
      {
        name: "肾养阳",
        price: "6800\u5143",
        desc: "（滋阴养阳、健腰益肾、调和寒热、增长精力、调理生殖泌尿系统。）",
        nameEn: "Kidney Yang Nourishment",
        descEn: "Nourishes yin and yang, strengthens the waist and kidneys, harmonizes cold and heat, increases energy, and regulates the reproductive and urinary systems.",
      },
    ],
  },
  {
    id: 'daoyin',
    name: "导引桩功",
    nameEn: "Daoyin & Standing Practice",
    items: [
      {
        name: "秘传八段锦",
        price: "8k\u5143",
        desc: "（理三焦益五脏，锻炼心肺，泻肝利胆，健脾养胃，补肾生精，强壮身体）",
        nameEn: "Secret Baduanjin",
        descEn: "Regulates the triple burner and benefits the five viscera; exercises heart and lungs; drains liver and benefits gallbladder; strengthens spleen and stomach; tonifies kidney and essence; strengthens the body.",
      },
      {
        name: "秘传五禽戏",
        price: "8k\u5143",
        desc: "（强身健骨、健脾养胃、调理脊椎、促进睡眠、补肺固表、补肾生精、泻肝利胆、改善脏腑）",
        nameEn: "Secret Wuqinxi",
        descEn: "Strengthens body and bones; strengthens spleen and stomach; regulates the spine; promotes sleep; tonifies lung and consolidates exterior; tonifies kidney and essence; drains liver and benefits gallbladder; improves the viscera.",
      },
      {
        name: "秘传五段锦",
        price: "8k\u5143",
        desc: "（比普传八段锦更简要更系统，调理程度更深，提升了效率和效果，是养生导引法之集大成者）",
        nameEn: "Secret Wuduanjin",
        descEn: "More concise and systematic than common Baduanjin, with deeper regulation that improves efficiency and results \u2014 a culmination of nourishing-life daoyin methods.",
      },
      {
        name: "延年六式 ",
        price: "8k",
        desc: "（延年益寿，人老原来有药医。）",
        nameEn: "Six Longevity Forms",
        descEn: "Prolongs life and health: even in old age, there is still a remedy.",
      },
      {
        name: "十经引",
        price: "8k",
        desc: "（调养经脉，包括气脉和血脉，协调经脉运行。）",
        nameEn: "Ten-Meridian Guidance",
        descEn: "Regulates the meridians, including the qi vessels and blood vessels, coordinating meridian circulation.",
      },
      {
        name: "养气桩",
        price: "8k",
        desc: "（养气调神,轻松舒适,濡养气血,调理不良精神状态，系养生桩中的极品）",
        nameEn: "Qi-Nourishing Stance",
        descEn: "Nourishes qi and regulates spirit; relaxed and comfortable; moistens qi and blood and improves poor mental states \u2014 a fine grade among health stances.",
      },
      {
        name: "保元桩",
        price: "5k\u5143",
        desc: "（简单不累，益中养脏，保护元气，有益脏腑，改善中气不足及心火旺盛状态）",
        nameEn: "Yuan-Preserving Stance",
        descEn: "Simple and not tiring; benefits the middle and nourishes the organs; protects primal qi and benefits the viscera; improves insufficient middle qi and excess heart-fire.",
      },
    ],
  },
  {
    id: 'yitai',
    name: "仪态",
    nameEn: "Posture & Form",
    items: [
      {
        name: "滋阴驻颜：",
        price: "2w",
        desc: "（滋阴养颜，润泽、活化面部皮肤，延缓皮肤老化和体貌衰老。）",
        nameEn: "Yin-Nourishing Beauty",
        descEn: "Nourishes yin and beauty, moistens and revitalizes facial skin, and delays skin aging and decline of bodily appearance.",
      },
      {
        name: "美体塑形术",
        price: "36800\u5143",
        desc: "（端正形体仪态纠正含胸驼背等不良姿态，分部价格；头颈5000元、胸背5000元、腰胯5000元、腰腹5000元、肩臂5000元、腿足5000元、整体5000元、瘦身1800元）",
        nameEn: "Body Shaping",
        descEn: "Corrects body alignment and posture, addressing hunchback and other poor postures; partial prices: neck 5000 yuan, chest/back 5000 yuan, waist/hips 5000 yuan, waist/abdomen 5000 yuan, shoulders/arms 5000 yuan, legs/feet 5000 yuan, overall 5000 yuan, slimming 1800 yuan.",
      },
    ],
  },
  {
    id: 'zonghe',
    name: "综合调理",
    nameEn: "General Conditioning",
    items: [
      {
        name: "情志调理",
        price: "1.5w\u5143",
        desc: "（失眠嗜睡5000元、抑郁狂躁5000元、恐慌焦虑5000元）",
        nameEn: "Emotional Conditioning",
        descEn: "Insomnia or hypersomnia 5000 yuan, depression or mania 5000 yuan, panic or anxiety 5000 yuan.",
      },
      {
        name: "体弱：",
        price: "8k",
        desc: "（调理先天不足、后天失调，改善亚健康。）",
        nameEn: "Physical Weakness",
        descEn: "Regulates congenital insufficiency and acquired imbalance, improving sub-health.",
      },
      {
        name: "三高：",
        price: "8k\u5143",
        desc: "（三高人士的健康辅助锻炼法）",
        nameEn: "The Three Highs",
        descEn: "Auxiliary health exercise method for people with the three highs (hypertension, hyperglycemia, hyperlipidemia).",
      },
      {
        name: "温肠：",
        price: "8k\u5143",
        desc: "（温肠健腹，调理肠道健康。）",
        nameEn: "Warming the Intestines",
        descEn: "Warms the intestines and strengthens the abdomen, regulating intestinal health.",
      },
      {
        name: "痔疮调理",
        price: "5k\u5143",
        desc: "（有益内痔外痔混合痔健康。）",
        nameEn: "Hemorrhoid Conditioning",
        descEn: "Benefits the health of internal, external, and mixed hemorrhoids.",
      },
      {
        name: "风寒调理",
        price: "5k\u5143",
        desc: "（调养风寒、风热不适及鼻子长期不适等。）",
        nameEn: "Wind-Cold Conditioning",
        descEn: "Regulates wind-cold and wind-heat discomfort and chronic nasal discomfort.",
      },
      {
        name: "颈部调养",
        price: "5k\u5143",
        desc: "（调养颈部不适。）",
        nameEn: "Neck Care",
        descEn: "Regulates neck discomfort.",
      },
      {
        name: "腰部调养",
        price: "5k\u5143",
        desc: "（调养腰部不适。）",
        nameEn: "Lower-Back Care",
        descEn: "Regulates lower-back discomfort.",
      },
      {
        name: "膝腿调养",
        price: "5k\u5143",
        desc: "（调养膝腿不适。）",
        nameEn: "Knee & Leg Care",
        descEn: "Regulates knee and leg discomfort.",
      },
      {
        name: "肩臂调养",
        price: "5k\u5143",
        desc: "（调养肩臂不适。）",
        nameEn: "Shoulder & Arm Care",
        descEn: "Regulates shoulder and arm discomfort.",
      },
    ],
  },
  {
    id: 'shoujue',
    name: "手诀",
    nameEn: "Hand Seals",
    items: [
      {
        name: "采药诀",
        price: "8k",
        desc: "（此诀真正作用系活子时采药之法）",
        nameEn: "Caiyao (Gathering Medicine) Seal",
        descEn: "The true function of this seal is gathering medicine at the active zi-hour.",
      },
      {
        name: "定丹诀",
        price: "8k",
        desc: "（令气抱丹田，自然无副作用，对丹田虚亏者效果好）",
        nameEn: "Dingdan (Fixing the Elixir) Seal",
        descEn: "Makes qi embrace the dantian naturally without side effects; effective for deficiency of the dantian.",
      },
      {
        name: "养脏诀",
        price: "8k",
        desc: "（蕴养五脏六腑，平衡五脏之气，内脏不适可以使用）",
        nameEn: "Yangzang (Nourishing Organs) Seal",
        descEn: "Nourishes the five viscera and six bowels and balances the qi of the five organs; usable for internal organ discomfort.",
      },
      {
        name: "肺气诀",
        price: "5k",
        desc: "（此诀可以调肺气，极有益于肺部健康，并可辅助练习各种呼吸法）",
        nameEn: "Feiqi (Lung Qi) Seal",
        descEn: "Regulates lung qi, greatly benefits lung health, and assists the practice of various breathing methods.",
      },
      {
        name: "坎离诀",
        price: "6k",
        desc: "（此诀可令心肾相交，水火既济，经常练习对发生活子时产药具有助力作用）",
        nameEn: "Kanli (Water-Fire) Seal",
        descEn: "Brings heart and kidney into mutual meeting and water and fire into completion; regular practice helps when the active zi-hour arises to produce medicine.",
      },
      {
        name: "肩颈诀",
        price: "5k",
        desc: "（可令体内气血调理颈肩上臂部位，对颈肩上臂健康极其有益）",
        nameEn: "Jianjing (Neck & Shoulder) Seal",
        descEn: "Directs internal qi and blood to regulate the neck, shoulders, and upper arms \u2014 greatly beneficial to their health.",
      },
      {
        name: "降火诀",
        price: "6k",
        desc: "（可以向下收中丹田气，降五火、浮气，五火指五脏火气）",
        nameEn: "Jianghuo (Lowering Fire) Seal",
        descEn: "Draws qi of the middle dantian downward to lower the five fires and floating qi; the five fires are the fires of the five viscera.",
      },
      {
        name: "秘子午诀",
        price: "5k",
        desc: "（息心宁神，降火静气，比传世子午诀效果加倍再加倍，过于虚弱者不可使用）",
        nameEn: "Secret Ziwu Seal",
        descEn: "Calms the mind and spirit and lowers fire to quiet qi \u2014 twice again the effect of the transmitted Ziwu seal; must not be used by those who are too weak.",
      },
      {
        name: "平衡诀",
        price: "5k",
        desc: "（此诀令左右两侧身体平衡，对两侧身体健康状况失衡的情况有极好的养生作用）",
        nameEn: "Pingheng (Balancing) Seal",
        descEn: "Balances the left and right sides of the body; highly beneficial for maintaining health when the two sides are imbalanced.",
      },
      {
        name: "升降诀",
        price: "5k",
        desc: "（此诀可随意操控体内气机上升或下降，气血瘀滞者亦可用）",
        nameEn: "Shengjiang (Rising & Descending) Seal",
        descEn: "Allows free direction of internal qi rising or descending; usable also for those with stagnation of qi and blood.",
      },
      {
        name: "任脉诀",
        price: "5k",
        desc: "（此诀可令任脉自然通畅，无任何副作用）",
        nameEn: "Renmai (Conception Vessel) Seal",
        descEn: "Makes the Conception Vessel naturally unobstructed, without any side effects.",
      },
      {
        name: "督脉诀",
        price: "5k",
        desc: "（此诀可令督脉自然通畅，无任何副作用）",
        nameEn: "Dumai (Governing Vessel) Seal",
        descEn: "Makes the Governing Vessel naturally unobstructed, without any side effects.",
      },
      {
        name: "龙虎诀",
        price: "6k",
        desc: "（此诀可保肾固精，防止练功虚火浮气导致的夜遗。可搭配益肾）",
        nameEn: "Longhu (Dragon-Tiger) Seal",
        descEn: "Protects the kidneys and secures essence, preventing nocturnal emission caused by deficient fire and floating qi during practice. Can be paired with Kidney Care.",
      },
    ],
  },
];

export const yangshengNote = "注：曾经参加上面内容学习除手诀以外的，学习第二个优惠10，学习第三个优惠15，学习第四个及更多全部优惠20%。";

export const yangshengNoteEn = "Note: for those who have previously studied any of the items above other than the hand seals, the second item receives a discount of 10, the third 15, and the fourth and beyond a discount of 20% across the board.";
