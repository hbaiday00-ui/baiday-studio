/* ============================================================
   Baiday Studio – Wish Generator
   ============================================================ */

const WishGen = {
    relationships: [
        { value: 'general', label: '👤 General' },
        { value: 'friend', label: '👫 Friend' },
        { value: 'mom', label: '👩 Mom' },
        { value: 'dad', label: '👨 Dad' },
        { value: 'partner', label: '💕 Partner' },
        { value: 'sibling', label: '🤝 Sibling' },
        { value: 'colleague', label: '💼 Colleague' }
    ],
    tones: [
        { value: 'heartfelt', label: '💖 Heartfelt' },
        { value: 'funny', label: '😄 Funny' },
        { value: 'formal', label: '🎩 Formal' }
    ],

    _t: {
        general: {
            heartfelt: [
                "Happy Birthday, {name}! 🎂 May this beautiful day mark the beginning of your most amazing year yet. You are loved far more than words can express!",
                "Wishing you a birthday as radiant as your smile, {name}! 🌟 May every moment overflow with joy, and every dream you hold come beautifully true.",
                "Happy Birthday, {name}! 🎉 May love surround you, laughter lift you, and happiness never leave your side. You truly deserve the world!",
                "Another gorgeous year for a gorgeous soul! Happy Birthday, {name}! 💫 May this year bring adventures worth retelling and moments worth cherishing forever.",
                "Happy Birthday! 🎂 May your day be as wonderful as you make every day for the people around you, {name}. The world shines brighter because you're in it!"
            ],
            funny: [
                "Happy Birthday, {name}! 🎉 They say age is just a number — yours is simply a very impressive one now! Stay fabulous regardless!",
                "Another year older, another year wiser... allegedly! 🎂 Happy Birthday, {name}! May the candles not trigger the fire alarm this year!",
                "Happy Birthday, {name}! 🌟 Don't think of it as getting older — think of it as unlocking a rare premium achievement. You're a limited edition!",
                "Congrats on surviving another lap around the sun, {name}! 🌞 Most people can't even handle one. You're basically a professional at birthdays now!",
                "Happy Birthday, {name}! 🎂 Remember — you're not old, you're vintage. And vintage only gets more valuable with time. Cheers to that!"
            ],
            formal: [
                "On the auspicious occasion of your birthday, {name}, please accept my most sincere congratulations and warmest wishes for a year of great achievement.",
                "Dear {name}, I extend my heartfelt birthday greetings. May the coming year bring success, good health, and all the happiness you so richly deserve.",
                "On your birthday, {name}, may you be celebrated as the remarkable individual you are. Wishing you a day of joy and a year of continued excellence."
            ]
        },
        friend: {
            heartfelt: [
                "Happy Birthday to my incredible friend, {name}! 🎉 You've added so much color, laughter, and love to my life. Today, the universe celebrates the gift that you are!",
                "Here's to you, {name}! 💫 A friend who laughs with me, holds me up, and makes every ordinary moment feel extraordinary. Happy Birthday — I'm so grateful for you!",
                "Happy Birthday, {name}! 🎂 Friends like you are rare treasure — precious and irreplaceable. Thank you for being my constant in a changing world. Love you!",
                "To my forever friend {name} — Happy Birthday! 🌟 May this year give you everything your beautiful heart has been wishing for. You deserve every single bit.",
                "Happy Birthday, {name}! 🎉 Time and distance can never dim what we share. You'll always be one of my favorite humans, and today I celebrate everything that makes you YOU!"
            ],
            funny: [
                "Happy Birthday, {name}! 🎂 Thanks for still being my friend after everything. You're either incredibly loyal or you just can't escape. Either way — grateful!",
                "You're officially a year older now, {name}! 🎉 Don't worry — I'll never tell. Our friendship vault is sealed. Happy Birthday, partner-in-crime!",
                "Happy Birthday, {name}! 🌟 You used to be wild and carefree. Now you're slightly less wild. But still absolutely the best! Here's to another fabulous year!",
                "Happy Birthday to my ride-or-die, {name}! 🎂 Who needs a therapist when you have a friend like me? Don't answer that. Just enjoy your day!"
            ],
            formal: [
                "Dear {name}, on your birthday I wish to convey my deepest appreciation for the gift of your friendship. May your day be as special as your impact on my life.",
                "Happy Birthday, {name}. Your friendship has been among the most cherished aspects of my life. Wishing you profound joy and success in the year ahead."
            ]
        },
        mom: {
            heartfelt: [
                "Happy Birthday, Mom! 💖 You are my first home and my forever safe place. Today and always, I celebrate you with everything in my heart!",
                "To the woman who gave me life and taught me to truly live — Happy Birthday, Mom! 🌸 Your love is the greatest story ever told. I love you beyond all measure!",
                "Happy Birthday to my amazing Mom! 🎂 Every lesson, every sacrifice, every hug — I carry it all with me. You are irreplaceable and endlessly loved.",
                "Mom, today is entirely about YOU! 🎉 No worrying, just celebrating. You are the heart and soul of this family. We love you more than words can hold!",
                "Happy Birthday, Mom! 💕 You raised me with grace and love. I hope today brings you even a fraction of the joy you've given me all my life!"
            ],
            funny: [
                "Happy Birthday, Mom! 🎂 Thanks for putting up with me all these years. If patience were an Olympic sport, you'd own every gold medal!",
                "Mom, you're the reason I turned out this amazing! 😄 So really, today is a tribute to YOUR extraordinary parenting skills. Happy Birthday!",
                "Happy Birthday, Mom! 🌸 They say you become your parents as you age — I consider that the highest compliment. You're legendary, and I aspire to be half as great!",
                "Happy Birthday to the woman who's seen me at my absolute worst and still says 'I love you'! 🎂 Mom, you're genuinely one of a kind. Thank you!"
            ],
            formal: [
                "Dearest Mom, on your birthday I express the profound gratitude and love I hold for you. Your wisdom and grace have shaped everything I am. Happy Birthday with all my love.",
                "Happy Birthday, Mom. Words cannot fully express how much you mean to me. Your love and support have been the greatest blessing of my life. May your day be extraordinary."
            ]
        },
        dad: {
            heartfelt: [
                "Happy Birthday, Dad! 🎉 You are my hero, my rock, and the standard by which I measure everything. Thank you for showing me what true strength and love look like!",
                "To the man who taught me to dream big and work hard — Happy Birthday, Dad! 🎂 Your belief in me has moved mountains. Today we celebrate the greatest man I know!",
                "Happy Birthday, Dad! 🌟 From all the stories you told to all the lessons you lived — you have given me the richest inheritance of all: a life of meaning and love.",
                "Dad, today is YOUR day! 🎉 No responsibilities, just celebration. You've given so much to this family — today we pour it all back. Happy Birthday! We love you endlessly!"
            ],
            funny: [
                "Happy Birthday, Dad! 🎂 You said I could be anything. Today I choose to let you relax while I handle everything. Enjoy it — it's a strictly limited-time offer!",
                "Dad, you're the reason I have terrible jokes AND great wisdom! 😄 Happy Birthday to my original source of both comedy and profound life lessons. You're a legend!",
                "Happy Birthday, Dad! 🎉 You've given me the gift of life, questionable sense of direction, and the ability to find every shortcut that doesn't work. I wouldn't trade any of it!"
            ],
            formal: [
                "Dear Dad, on this special day I wish to honor the incredible man you are. Your lifelong guidance has been my greatest compass. Happy Birthday with deep respect and gratitude.",
                "Happy Birthday, Dad. Your dedication and quiet strength have been an unmatched inspiration. May your day be filled with the peace and joy you so richly deserve."
            ]
        },
        partner: {
            heartfelt: [
                "Happy Birthday to the love of my life! 💕 You are my favorite person, my greatest adventure, and the reason every ordinary day feels magical. I love you endlessly!",
                "My darling, today the world celebrates the day that gave me the greatest gift — you! 🌹 Happy Birthday! May every moment be as beautiful as the love we share.",
                "Happy Birthday, my love! 💖 Being with you has taught me that magic is real, and that home is a person, not a place. I'm so grateful you are my home.",
                "To the one who knows me completely and loves me anyway — Happy Birthday! 🎉 You are extraordinary, irreplaceable, and endlessly treasured. Today is all about YOU!",
                "Happy Birthday, my heart! 💫 I fall deeper in love with you every single day. May the universe pour onto you every good thing you deserve — you deserve absolutely everything!"
            ],
            funny: [
                "Happy Birthday to my favorite weirdo! 🎂 You're stuck with me, my terrible jokes, and questionable snack habits for life. Lucky you! I love you completely.",
                "Happy Birthday, babe! 🎉 They say behind every great person stands a great partner. So technically, you owe me a lot — I'll settle for a birthday hug though!",
                "Happy Birthday to the person who tolerates my playlist, my mood swings, AND my midnight snack raids! 🍫 You are certified hero-level amazing. I love you!"
            ],
            formal: [
                "On your birthday, my dearest, I wish to express the immeasurable love and admiration I hold for you. You are my greatest joy and most cherished companion. Happy Birthday.",
                "Happy Birthday. In all the world, no one makes my life richer or more beautiful than you. May your day reflect the extraordinary person you truly are."
            ]
        },
        sibling: {
            heartfelt: [
                "Happy Birthday to my amazing sibling! 🎉 We share memories no one else could ever understand, a bond forged in childhood, and a love that only grows stronger with time!",
                "Growing up with you was the greatest adventure, and watching you become who you are fills me with endless pride. Happy Birthday! 🌟 Love you to the moon and back!",
                "Happy Birthday! 💫 No matter how many years pass or how far apart we are, you'll always be my first best friend. Today we celebrate the incredible person you are!",
                "To my sibling and one of my very best friends — Happy Birthday! 🎂 Thanks for all the inside jokes, shared adventures, and silent understanding. You mean the world to me."
            ],
            funny: [
                "Happy Birthday to the sibling I was given and would totally have chosen anyway! 🎉 You're my favorite — don't tell the others. Have an amazing day!",
                "Happy Birthday! 🎂 As your sibling, I'm legally obligated to embarrass you today. But you're actually pretty great — don't let it go to your head. Love you!",
                "Happy Birthday, sibling! 🌟 We survived childhood together, which proves we can handle anything life throws at us. Here's to another year of you borrowing my stuff!"
            ],
            formal: [
                "Dear sibling, on your birthday I wish to acknowledge what a remarkable person you have become. Your resilience and kindness are a constant inspiration. Wishing you great happiness.",
                "Happy Birthday. As we journey through life, I am continually grateful for the bond we share. May this year bring you extraordinary fulfillment and lasting joy."
            ]
        },
        colleague: {
            heartfelt: [
                "Happy Birthday, {name}! 🎉 Working alongside you is a true privilege. Your energy and generosity make our team exceptional. May your birthday be as bright as the spirit you bring every day!",
                "Happy Birthday, {name}! 🌟 Our workplace is a richer, more inspiring place because of you. Today we celebrate YOU as a person, not just a professional. Have a wonderful day!",
                "Wishing you the happiest of birthdays, {name}! 🎂 Your professionalism and warmth set the standard for all of us. May this year bring you well-deserved recognition and deep joy!"
            ],
            funny: [
                "Happy Birthday, {name}! 🎉 Another year closer to retirement — but we're absolutely not ready to lose you yet! You make Monday mornings almost bearable. Enjoy your day!",
                "Happy Birthday, {name}! 🎂 They say hard work pays off. After seeing you in action this year, you should at the very very least be paid in unlimited cake!",
                "Happy Birthday, {name}! 🌟 You're not just a great colleague — you're the person who makes office coffee breaks actually worth taking. That's a genuine superpower!"
            ],
            formal: [
                "Dear {name}, please accept my sincere birthday wishes. Your professional contributions and collegial spirit are greatly valued. May the coming year bring continued achievement and personal satisfaction.",
                "Happy Birthday, {name}. On this occasion I wish to acknowledge your invaluable contribution to our team. Wishing you excellent health and every success in the year ahead."
            ]
        }
    },

    _currentIdx: 0,
    _currentPool: [],

    generate(opts) {
        const { name, relationship = 'general', tone = 'heartfelt' } = opts;
        const relGrp = this._t[relationship] || this._t.general;
        const pool = relGrp[tone] || relGrp.heartfelt || this._t.general.heartfelt;
        this._currentPool = pool;
        this._currentIdx = Math.floor(Math.random() * pool.length);
        return this._fill(pool[this._currentIdx], name);
    },

    next(name) {
        if (!this._currentPool.length) return '';
        this._currentIdx = (this._currentIdx + 1) % this._currentPool.length;
        return this._fill(this._currentPool[this._currentIdx], name);
    },

    _fill(tpl, name) {
        return tpl.replace(/{name}/g, name || 'you').replace(/{age}/g, '');
    }
};
