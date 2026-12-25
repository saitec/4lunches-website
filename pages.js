/* Every inner page, as words. site.js draws them. One page: [id, picture, name in the index, title, lead, question that goes in the box, blocks].
   Blocks: text(heading, words...), list(heading, lines), steps(heading, [title, words]), talk([who, line]), pair(heading, [no, yes]), beads() for the map, more(heading, [page id, words]). */
const text = (h, ...p) => ({ k: 'text', h, p }), list = (h, l) => ({ k: 'list', h, l }), steps = (h, l) => ({ k: 'steps', h, l }), talk = (...l) => ({ k: 'talk', l }), pair = (h, l, heads = ['Instead of this', 'We ask this']) => ({ k: 'pair', h, l, heads }), more = (h, l) => ({ k: 'more', h, l }), beads = (h, l) => ({ k: 'beads', h, l })
const A = 'ai', T = 'them'

const work = [
  ['method', 'closed', 'The method', 'One question, start to finish.', 'Ten steps. Most of the work happens before the first call and after the last one.', 'Can you walk me through a study?', [
    steps('Before we call', [
      ['Start with the decision', 'What will you do differently once you know? If nothing changes either way, save your money.'],
      ['Write down your guess', 'Everyone on your team writes one line: why they think it’s happening. We seal it. You’ll want to see it later.'],
      ['Make the question smaller', '“Why are sales down?” is five questions. “Why did people who bought every month stop in June?” is one.'],
      ['Pick who to call', 'We take your customer list and draw names by chance. The happy ones and the angry ones get the same odds.'],
      ['Make five calls, then stop', 'Somebody always misunderstands question two. So we fix it before the rest of the calls go out.'],
    ]),
    steps('The calls, and after', [
      ['Our AI calls', 'It says it’s an AI, asks if now is okay, and then it asks why. One question at a time. Short ones.'],
      ['Sort by reason', 'Every answer goes under a reason in the customer’s own words. If it fits nowhere, it gets its own pile.'],
      ['A person listens again', 'They open the recording behind each reason and check that it holds up.'],
      ['You get one page', 'The reasons, how many people gave each, and the recording behind every line. Then we open your sealed guesses.'],
      ['You fix it, we call again', 'Same question, a while later. If the reason went away, the fix worked. If it didn’t, better to know now.'],
    ]),
    talk([A, 'You used to order every month. What changed in June?'], [T, 'Nothing changed. I just got busy.'], [A, 'What did you use in July?'], [T, 'Whatever the shop had. Yours wasn’t there.']),
    text('What you get at the end', 'One page you can read in the lift. Behind it, every call, every photo and every line we threw out, with the reason we threw it out.'),
    more('Go deeper', [['map', 'What a finding is made of'], ['questions', 'How we write a question'], ['limits', 'What this can’t do']]),
  ]],
  ['map', 'beads', 'What a finding is made of', 'What is a finding made of?', 'Eight beads on one string. Pull any one and you can follow it all the way back to a person on the phone.', 'Can you show me the call behind a finding?', [
    beads('Tap a bead', [
      ['The decision', 'The thing you’re stuck on. Everything hangs from this one.', 'Do we cut the price, or not?', 'One study, one decision.'],
      ['The question', 'What you’d need to know to stop being stuck.', 'Why did monthly buyers stop in June?', 'If the answer can’t change the decision, we drop the question.'],
      ['The person', 'Someone it happened to. We keep what they bought and when, and leave their name off.', 'Bought eleven months in a row. Then nothing.', 'It has to have happened to them. Hearsay doesn’t count.'],
      ['The call', 'One conversation, recorded with their okay.', 'Call 07. Four minutes, half of it in Hindi.', 'If they say no, there is no call.'],
      ['The moment', 'The smallest piece we keep. A sentence, a pause, a photo or an order, with the exact second it happened.', '“Yours wasn’t there.” At 1:51.', 'Exact words. If we tidied them up, they’re ours and they don’t count.'],
      ['The reason', 'Moments from different people that say the same thing.', 'The shop ran out.', 'It’s named in their words. One person can have two reasons.'],
      ['The finding', 'A reason that holds up when you look at it from another side.', '21 of 40 said the shop ran out. Their photos and their orders agree.', 'At least two kinds of proof. If they disagree, we write that down too.'],
      ['The fix', 'What you do on Monday. Then we call again, and it starts from the top.', 'Get stock into those shops before touching the price.', 'A finding nobody can act on goes at the bottom of the page.'],
    ]),
    text('Why bother with the string?', 'A lot of reports start at the last bead. You get a nice sentence and no way to ask who said it.', 'With the string, you can argue with it. Tap the finding, land on the reason, open the moment, press play. If you don’t agree, you’ll know exactly which bead you don’t agree with.'),
    text('What the string lets you do', 'Ask an old study a new question, because the moments are still there. Put two studies side by side. Notice that a reason from March came back in October, and that nobody fixed it.'),
    text('What about the ones that don’t fit?', 'They stay on the table. In the sample study four people out of forty had reasons of their own. We could squeeze them in somewhere. We’d rather show you four loose beads.'),
    text('Where the idea comes from', 'Researchers have been cutting reports into small, traceable pieces for a while. It’s called <a href="https://maze.co/collections/user-research/atomic-research/" target="_blank" rel="noopener">atomic research</a>. We added the voice, the photos and the orders, and the call back at the end.'),
  ]],
  ['why', 'cupphone', 'Why we call', 'Why would you call someone in this day and age?', 'Because people are nice, busy, and a bit wrong about themselves. A call is the cheapest way to find out where.', 'Which of my numbers needs a phone call?', [
    text('People don’t know why they chose', 'In 1977, two psychologists laid out four pairs of stockings and asked shoppers to pick the best. All four pairs were identical. People leaned towards the one on the far right.', 'When asked why, <a href="https://www3.nd.edu/~ghaeffel/Nisbett&Wilson(1977).pdf" target="_blank" rel="noopener">nobody mentioned the position</a>. They had other reasons, and they meant them.', 'So the first reason is where we start.'),
    text('They’ll defend a choice they never made', 'Researchers in Sweden let shoppers taste two jams and pick one. Then they secretly swapped the jar and asked them to taste their favourite again.', '<a href="https://pubmed.ncbi.nlm.nih.gov/20637455/" target="_blank" rel="noopener">No more than half the swaps were noticed</a>, even when the jams were cinnamon apple and grapefruit. The rest explained why they liked the one they had turned down.', 'This is why we put the orders next to the words.'),
    text('Some things are easier to tell a machine', 'In a 2014 study, people talked to an on-screen interviewer about their health. The ones who thought no human was watching <a href="https://ict.usc.edu/?p=256402" target="_blank" rel="noopener">held back less</a>.', 'That was a health interview on a screen, and ours is a phone call about shampoo. So we take it as a good sign and keep checking.'),
    list('So this is what we believe', ['The first answer is manners. Ask again.', 'A pause is worth writing down. It is never worth guessing about.', 'If the words and the orders disagree, that’s the interesting part.', 'A small number of real reasons beats a big number of ticked boxes, when you’re asking why.', 'If you can’t play the recording, you don’t have a finding.', 'We could be wrong. So you get to check.']),
    text('What we don’t believe', 'We don’t read feelings from a voice. We don’t make up customers and interview them. And we don’t think a call replaces a survey. It tells you what to put in one.'),
    more('Go deeper', [['questions', 'How we write a question'], ['compare', 'Calls, surveys, focus groups'], ['limits', 'What this can’t do']]),
  ]],
  ['questions', 'bubble', 'How we write a question', 'Bad question, good question.', 'Most bad answers were bad questions first. This is how we fix them.', 'Can you fix my question?', [
    pair('Same thing, asked twice', [
      ['How much did you love the new pack?', 'What did you notice first?'],
      ['Is it too expensive?', 'What did you buy the last time, and what did it cost?'],
      ['Would you recommend us to a friend?', 'Who did you last tell about it? What did you say?'],
      ['How often do you usually buy it?', 'When was the last time?'],
      ['Did you like the taste and the smell?', 'How did it smell?'],
      ['Why don’t you use the app?', 'Show me what you do when you run out.'],
    ]),
    list('Our house rules', ['One thing per question. The word “and” is a warning.', 'Ask about the last time. “Usually” is where people start making things up.', 'Never put the answer in the question.', 'Use their word. If they call it “the blue one”, so do we.', 'Under twelve words. They’re on the phone, maybe in an auto.', 'After a big answer, wait.']),
    text('How many whys?', 'Until the answer stops changing. That’s often three. Past that people get annoyed, and fair enough. If someone says “that’s all”, that’s all.'),
    talk([A, 'What made you pick that one?'], [T, 'It’s good quality.'], [A, 'How could you tell?'], [T, 'My sister uses it.'], [A, 'What did she say about it?'], [T, 'Nothing. I saw it in her bathroom.']),
    text('What the AI may not ask', 'Nothing that sells. Nothing about caste, religion, politics or how someone votes. No card numbers, no OTPs, no passwords. You see every question before the first call and you can strike any of them.'),
  ]],
  ['people', 'lots', 'Who we call, and how many', 'Who do you call? And is forty enough?', 'The right people, picked by chance, until we stop hearing anything new.', 'How many people should you call for this?', [
    text('Your list, their odds', 'You give us the customers you’re allowed to contact. We narrow it to people it happened to, then draw names by chance. Nobody at your office gets to suggest “a very good customer”.'),
    list('Who we make sure to include', ['People who left. They’re the ones who know.', 'People who bought once.', 'People who buy a lot, for contrast.', 'People outside the big cities, if you sell there.', 'People who prefer another language, in that language.']),
    text('How many calls?', 'It depends on what you’re asking. If you want reasons, fewer than you’d think. A review of 23 papers found that new ideas mostly stop turning up after <a href="https://pubmed.ncbi.nlm.nih.gov/34785096/" target="_blank" rel="noopener">9 to 17 interviews</a>, when the people are alike and the question is narrow.', 'So we count what’s new. When several calls in a row bring nothing new, we stop. If the people are very different from each other, each kind gets its own count.'),
    text('The people we miss', 'Some don’t pick up. Some say no. They may think differently from the ones who talk to us, and we can’t know how. So you’ll see how many we tried, how many answered, and how many stayed.'),
    text('When you need a survey', 'If your next sentence is “what percentage of India”, you need to count heads. We’ll find the reasons. Then a survey can tell you how common each one is.'),
  ]],
  ['the-call', 'handset', 'What the call is like', 'What does the customer hear?', 'A few minutes with a polite AI that admits it’s an AI. Here it is, from the first ring.', 'Can I hear what my customers would hear?', [
    steps('From hello to bye', [
      ['It says who it is', '“Hi, I’m an AI, calling for the brand you ordered from in June. I’m not selling anything.”'],
      ['It asks', '“This is recorded, so a person can check what I write down. Is now okay?” If they say no, it says thanks and hangs up.'],
      ['It starts easy', '“What do you remember about the last time you bought it?” A thing that happened. Nothing to be right or wrong about.'],
      ['It asks why, then waits', 'If there’s a long pause, it stays quiet. A lot of good answers live on the other side of a pause.'],
      ['It switches when they do', 'If they move to another language halfway through a sentence, it goes along.'],
      ['It asks for a picture', 'Only if it helps, and only if they want to. The shelf, the bill, the pack at home.'],
      ['It says how to undo it', 'They can ask us to delete the call. Then it says bye.'],
    ]),
    talk([A, 'Is now okay?'], [T, 'Two minutes. I’m cooking.'], [A, 'Two is plenty. When did you last buy it?'], [T, 'Diwali. No, before. When my sister was here.']),
    list('Things it will never do', ['Pretend to be human.', 'Sell, upsell, or “just mention” an offer.', 'Ask for a card number, an OTP or a password.', 'Call again after a no.', 'Argue.']),
    text('Do people hang up?', 'Plenty do. 29.3% of people stay to the end of our calls. The platform average is 0.6%.'),
  ]],
  ['who-checks', 'hanko', 'Who checks the AI', 'So who checks the AI?', 'A person, with headphones. Nothing reaches you without their stamp.', 'Who will check my study?', [
    steps('Four things they check', [
      ['Was it the right person?', 'Someone who bought it. If their cousin picked up the phone, it’s a nice chat and it goes in the bin.'],
      ['Did they say that?', 'Machines mishear names, prices and Hinglish. “Sattar” is seventy. “Sattar” is also a man’s name. So we listen again.'],
      ['Did we push them?', 'If our question leaned one way, the answer goes, even if we liked it. Mostly if we liked it.'],
      ['Does it match what they did?', 'If they say “every month” and the orders say June, you see both.'],
    ]),
    list('What gets thrown out', ['Calls where someone else answered.', 'Answers to a question that leaned.', 'Lines we can’t hear clearly twice.', 'One-word calls where the person was being kind to us.', 'Anything the customer asked us to delete.']),
    text('You can see the bin', 'We tell you how many calls we threw out and why. If you think we got one wrong, open it and say so.'),
    text('Can the AI mark its own work?', 'It can flag things. It gets no vote. A machine that’s wrong in the call will be wrong the same way when it checks the call.'),
    more('Go deeper', [['map', 'What a finding is made of'], ['the-call', 'What the call is like']]),
  ]],
  ['compare', 'balance', 'Calls, surveys, focus groups', 'Do you even need us?', 'Maybe you don’t. Here’s when to use something else.', 'Should this be a call or a survey?', [
    pair('Use something else, or use us', [
      ['A survey, when you know the possible answers and want to count them.', 'Us, when you don’t know what the answers are yet.'],
      ['A focus group, when you want people to build on each other.', 'Us, when the loudest person in the room worries you.'],
      ['Your dashboard, when you want to know what happened.', 'Us, when it can’t tell you why.'],
      ['Reviews, when you want the very happy and the very angry.', 'Us, when you want everyone who said nothing.'],
      ['A researcher in the home, when you need to watch someone cook.', 'Us, when you need forty people this month.'],
      ['A test with real sales, when both versions already exist.', 'Us, when you’re still deciding what to make.'],
    ], ['Something else', 'Us']),
    text('Best together', 'Calls first, to find the reasons. Then a survey, to count them. Then your sales, to see if anyone was right.'),
    text('What about AI-made customers?', 'You can ask a computer to pretend to be your customer. It’ll be quick and very agreeable. It has also never stood in a shop in Hubballi wondering which blue pack is the real one.'),
    more('Go deeper', [['limits', 'What this can’t do'], ['people', 'Who we call, and how many']]),
  ]],
  ['limits', 'plate', 'What this can’t do', 'What’s not on the menu.', 'A short list of things we’ll say no to. It saves everyone a month.', 'Is this something you can answer?', [
    list('We can’t tell you', ['How many people in India agree. Forty calls find the reasons. A survey counts heads.', 'What someone felt. We hear a pause. We don’t know what’s in it.', 'What they’ll do next year. People are bad at that. So are we.', 'What someone thinks if they never pick up.', 'If your ad will go viral.']),
    list('We won’t do', ['Call people you’re not allowed to call.', 'Hide who the call is for, if they ask.', 'Call children.', 'Write questions that lead to the answer you’ve already put in the deck.', 'Leave out the finding you didn’t like.']),
    text('Do you read emotions?', 'No. NIQ, who do this for a living, compared faces with brain readings and found <a href="https://nielseniq.com/global/en/insights/commentary/2022/about-face-the-shift-away-from-facial-coding-technology/" target="_blank" rel="noopener">almost no link</a>. Voices are no easier. We write down that it was a six second pause, and then we ask again.'),
    text('What if the answer is “we don’t know”?', 'Then that’s what the page says, with what we’d ask next. An honest blank is cheaper than a confident wrong turn.'),
  ]],
]

const uses = [
  ['use-who', 'onigiri', 'Know who buys', 'Who’s buying this, then?', 'The person in your deck is 25 to 34 and loves authenticity. The person at the counter is buying it for her father-in-law.', 'Who really buys this, and when?', [
    text('Ask this when', 'Your sales are fine and you can’t say who they’re coming from. Or when three people on your team describe three different customers.'),
    list('What we’d ask', ['Who was it for?', 'Where were you when you ran out?', 'What else was in the bag?', 'Who in the house notices when it’s missing?', 'What did you use before this?']),
    talk([A, 'Who was it for?'], [T, 'For me. Well, my son finishes it.'], [A, 'Does he ask for it?'], [T, 'He doesn’t ask. He just finishes it.']),
    steps('How we’d run it', [['Split the list by how they buy', 'Once, now and then, all the time. Each group gets its own calls.'], ['Ask about one real day', 'The last time they bought it, from leaving the house to opening the pack.'], ['Check it against the orders', 'Day, time, basket size. People remember the reason and forget the Tuesday.']]),
    text('What you walk away with', 'A few real buyers, each described by what they were doing when they bought it. In their words, with the calls behind them. You can finally retire the stock photo.'),
    text('What it won’t tell you', 'How big each group is. For that we’d count, or you would.'),
  ]],
  ['use-idea', 'bulb', 'Test an idea', 'Would you buy this if we made it?', 'Everyone says yes to that. So we don’t ask it that way.', 'Would you buy this if we made it?', [
    text('Ask this when', 'It’s still a sketch, a name, or a line on a slide. While it’s cheap to be wrong.'),
    list('What we’d ask', ['Tell it back to me. What is it?', 'What would you stop buying to buy this?', 'Where would you look for it in the shop?', 'What would your mother say about it?', 'What’s the catch?']),
    talk([A, 'So what is it?'], [T, 'It’s like a snack, but healthy.'], [A, 'When would you eat it?'], [T, 'When I’m being good. So, Monday.']),
    steps('How we’d run it', [['Send the idea first', 'One picture or two lines on WhatsApp. No brand film, no music.'], ['Ask them to explain it', 'If they can’t, the idea isn’t clear yet. That alone is worth the call.'], ['Ask what it replaces', 'Money comes from somewhere. If nothing gets pushed out, it was a polite yes.']]),
    text('What you walk away with', 'What people think it is, what they’d swap it for, and the line that made them laugh at it. Then you fix the idea and we call different people.'),
    text('What it won’t tell you', 'How much it’ll sell. Nobody knows that from a sketch, including the person with the spreadsheet.'),
  ]],
  ['use-pack', 'carton', 'Test an ad or a pack', 'What did you think it said?', 'You’ve looked at it for six weeks. They’ll look at it for two seconds, from the wrong angle, next to a rival.', 'What did you think it said?', [
    text('Ask this when', 'There are two versions and a very long email thread. Or the new pack is out and something feels off.'),
    list('What we’d ask', ['What’s the first thing you saw?', 'Who is it for?', 'What is it asking you to do?', 'Which one is the old one?', 'Would you worry it was a copy?']),
    talk([A, 'What did you see first?'], [T, 'The discount.'], [A, 'There’s no discount on it.'], [T, 'The red circle. That means discount, no?']),
    steps('How we’d run it', [['One person, one version', 'Show someone both and they turn into a designer. We want a shopper.'], ['Take it away, then ask', 'They look, it’s gone, and they tell us what they remember. Just like a shelf.'], ['Ask for a photo of theirs', 'The pack at home, where it lives. You’ll learn a lot from a kitchen shelf.']]),
    text('What you walk away with', 'What each version said to people, in their words. The parts nobody saw. The parts they saw that aren’t there.'),
    text('What it won’t tell you', 'Which one wins awards.'),
  ]],
  ['use-price', 'tag', 'Set a price', 'Is it expensive, or is it just not worth it?', 'They sound the same on a call. They need very different fixes.', 'Is it too expensive, or not worth it?', [
    text('Ask this when', 'Someone has said “let’s just do a discount”. Or you’re about to raise the price and hoping nobody notices.'),
    list('What we’d ask', ['What did you pay the last time?', 'What did you buy instead, and what did that cost?', 'What would make you feel cheated?', 'If it cost ten rupees more, what would you do that day?', 'When was it worth it?']),
    talk([A, 'You said it got expensive.'], [T, 'Yes. It was ninety.'], [A, 'What is it now?'], [T, 'Also ninety. But the pack got smaller, na.']),
    steps('How we’d run it', [['Ask what they remember', 'Before we say any number. What people think it costs is a finding by itself.'], ['Walk up the ladder', 'Would you buy it at this? And this? We start in a different place for each person, so the first number doesn’t decide the rest.'], ['Ask what changed at the no', 'Out of budget, or out of patience? That one word splits your problem in two.']]),
    text('What you walk away with', 'The price where people start to flinch, and why they flinch there. Plus what they compare you to, which is often something you weren’t thinking about.'),
    text('What it won’t tell you', 'The one perfect price. For that, try two prices in two real places. We’ll help you pick which two.'),
  ]],
  ['use-shop', 'jar', 'Ask the shopkeeper', 'Nobody asks the shopkeeper.', 'He has watched people pick you up, turn you over, and put you back. Every day, for years.', 'What do people ask for and not find?', [
    text('Ask this when', 'One city is slow and your sales sheet says everything’s fine. Or a rival keeps getting the good spot by the counter.'),
    list('What we’d ask', ['What do people ask for that you don’t have?', 'What do you suggest when we’re out?', 'What came back this month?', 'Who visits you more, us or them?', 'Where have you put it? Can you send a photo?']),
    talk([A, 'What do you give them when it’s finished?'], [T, 'The other one. They don’t mind.'], [A, 'Do they come back and ask for the first one?'], [T, 'Once. After that they ask for the other one.']),
    steps('How we’d run it', [['Call when it’s quiet', 'Early afternoon, mostly. A shopkeeper with a queue will tell you anything to get off the phone.'], ['Keep it to three questions', 'He’s at work. We’re the interruption.'], ['Ask for one photo', 'Of the shelf as it is right now. No tidying up first.']]),
    text('What you walk away with', 'Where you ran out, what people took instead, and what the shelf looks like when your team hasn’t just visited.'),
    text('What it won’t tell you', 'What shoppers think. He’ll have opinions about that. We call the shoppers too.'),
  ]],
  ['use-app', 'switch', 'Fix the app', 'Where did you give up?', 'Your chart shows a cliff on step three. It doesn’t show the auntie holding the phone at arm’s length.', 'Where did you give up?', [
    text('Ask this when', 'People start and don’t finish. Or they finish once and never open it again.'),
    list('What we’d ask', ['What were you trying to do?', 'What happened just before you closed it?', 'What did you do instead?', 'Who did you ask for help?', 'Can you send me a picture of where you got stuck?']),
    talk([A, 'What happened after that screen?'], [T, 'It asked for my location.'], [A, 'And then?'], [T, 'Why does it want my location for a lipstick?']),
    steps('How we’d run it', [['Call soon', 'While they still remember. By next month it’ll be “I think it was slow”.'], ['Start from the job', 'They weren’t “onboarding”. They wanted dinner.'], ['Match it to your data', 'What they say happened, next to what the app says happened.']]),
    text('What you walk away with', 'The screens where people stopped and what they thought the screen was asking. That second part is what your team has been missing.'),
    text('What it won’t tell you', 'Every bug. We hear about the ones that made someone leave.'),
  ]],
  ['use-track', 'maki', 'Track the brand', 'Same question, every month. What moved?', 'A tracker tells you the score dropped two points. We’d like to know what they said that month.', 'Same question every month. What moved?', [
    text('Ask this when', 'You already have a number that goes up and down, and a meeting where everyone guesses why.'),
    list('What we’d ask, every time', ['Which brands come to mind first?', 'What’s the last thing you heard about us?', 'When did you last buy it? And before that?', 'What would you tell a friend about it?', 'What’s different since last year?']),
    talk([A, 'What have you heard about them lately?'], [T, 'They changed the taste.'], [A, 'Who told you that?'], [T, 'Everyone. I haven’t tried it.']),
    steps('How we’d run it', [['Freeze the questions', 'Same words, same order, same kind of people. Otherwise you’re measuring us.'], ['Add one new question', 'For whatever just happened. A launch, a rival, a rumour.'], ['Watch the new words', 'A phrase that three people use in May and nobody used in April. That’s usually where it starts.']]),
    text('What you walk away with', 'Each month: what stayed, what moved, and the calls where it moved. Reasons that turn up again get marked as again.'),
    text('What it won’t tell you', 'A two point change in a small group is mostly luck. We’ll say so, even when it’s a good two points.'),
  ]],
  ['use-leave', 'geta', 'Win them back', 'Why did you stop?', 'Most people don’t complain. They just go. You find out from a chart, three months late.', 'Why did you stop buying?', [
    text('Ask this when', 'People who bought every month went quiet. Before you send them all a coupon.'),
    list('What we’d ask', ['What did you buy instead?', 'When was the last time you nearly bought it?', 'What happened that week?', 'Did anyone at home notice?', 'What would have to be true for you to try it again?']),
    talk([A, 'What made you stop?'], [T, 'I didn’t stop.'], [A, 'Your last order was in June.'], [T, 'June? No. Oh. We moved in June.']),
    steps('How we’d run it', [['Find the gap in the orders', 'Regular, regular, regular, nothing. That’s who we call.'], ['Ask about the week, then the brand', '“What was going on in June?” gets you further than “why did you leave us?”'], ['Sort by what you can fix', 'Ran out, moved house, didn’t recognise the pack, stopped liking it. Two of those are yours.']]),
    text('What you walk away with', 'The reasons, split into the ones you can fix and the ones you can’t. A coupon only works on one of them.'),
    text('What it won’t tell you', 'Who will come back. But you can fix one reason and we’ll call again to see.'),
  ]],
  ['use-cities', 'pins', 'Listen in many cities', 'What do they call it in Hubballi?', 'The same pack is a treat in one city and a daily thing in the next. Your plan has one line for both.', 'Does this mean the same thing in every city?', [
    text('Ask this when', 'You’re going somewhere new. Or the same campaign worked in one place and died in another.'),
    list('What we’d ask', ['What do you call this at home?', 'What’s the local one everyone buys?', 'When do people have it here?', 'Who sells the good one?', 'Read me the name. What does it sound like?']),
    talk([A, 'What do you call it at home?'], [T, 'Biscuit.'], [A, 'It’s a cracker.'], [T, 'Everything is biscuit.']),
    steps('How we’d run it', [['Same questions, their language', 'And when they mix two languages in one sentence, so do we.'], ['Give each city its own pile', 'If you mix them, the big city wins and you learn nothing about the small one.'], ['Keep the original words', 'You read it in English with the original next to it. Some words don’t travel.']]),
    text('What you walk away with', 'What’s the same everywhere, what isn’t, and a list of words you shouldn’t put on a hoarding.'),
    text('What it won’t tell you', 'How a place feels. Go there. Eat something.'),
  ]],
]

const jobs = [
  ['in-brand', 'megaphone', 'In brand', 'You run the brand. They run their mouths.', 'What people say about you when you’re not in the room, and what they say to their sister.', 'What do they call us at home?', [
    steps('What lands on your desk', [['“The score dropped. Why?”', 'We ask the same people the same thing every month and listen for new words. <a href="#use-track">Track the brand</a>'], ['“Which of these two?”', 'One shopper, one version, two seconds. <a href="#use-pack">Test an ad or a pack</a>'], ['“Who are we for?”', 'We call people who bought it and ask who it was for. <a href="#use-who">Know who buys</a>']]),
    list('Good first questions', ['What do they call us at home?', 'What do they think we stand for, in their words?', 'Which brand do they mention before us?', 'What’s the last ad they remember? Was it even ours?']),
    talk([A, 'Which ad do you remember?'], [T, 'The one with the grandmother.'], [A, 'Which brand was it for?'], [T, 'Yours? No. The other one.']),
    text('What you walk into the meeting with', 'Three recordings, thirty seconds each. It’s hard to argue with a customer who’s right there in the room.'),
  ]],
  ['in-product', 'pencil', 'In product', 'Forty feature requests. One real problem.', 'People ask for buttons. We ask what they were trying to do.', 'Where do they get confused?', [
    steps('What lands on your desk', [['“They drop off at step three.”', 'We call them that week and ask what the screen was asking. <a href="#use-app">Fix the app</a>'], ['“Should we build this?”', 'We ask them to explain it back, then ask what it would replace. <a href="#use-idea">Test an idea</a>'], ['“Nobody uses it.”', 'We ask what they do instead. There’s always an instead.']]),
    list('Good first questions', ['Where do they get confused?', 'What did they use before this, and what do they miss about it?', 'What do they do right after they close it?', 'What have they worked out how to do that we never meant?']),
    talk([A, 'How do you keep track of it?'], [T, 'I take a screenshot.'], [A, 'There’s a save button.'], [T, 'Where does it save?']),
    text('What you walk into planning with', 'One problem, in the customer’s words, with the number of people who had it. Then the list of features gets shorter by itself.'),
  ]],
  ['in-sales', 'parcel', 'In sales', 'The sheet says delivered. The shelf says empty.', 'Between your warehouse and somebody’s kitchen, a few people know what happened. We call them.', 'Why is this city slower?', [
    steps('What lands on your desk', [['“This city is slow.”', 'We call the shops, then the shoppers, and see if they tell the same story. <a href="#use-shop">Ask the shopkeeper</a>'], ['“Let’s run a discount.”', 'First, was it the price? It’s worth one week of calls. <a href="#use-price">Set a price</a>'], ['“They’ve stopped ordering.”', 'Regular, regular, nothing. We ask about the week it stopped. <a href="#use-leave">Win them back</a>']]),
    list('Good first questions', ['Why is this city slower?', 'What does the shop give people when we’re out?', 'What did the rival do that we didn’t?', 'Which shops have us at the back?']),
    talk([A, 'How often does our person visit?'], [T, 'Which person?']),
    text('What you walk away with', 'A list of places and what went wrong in each. Some of it you can fix with a phone call of your own.'),
  ]],
  ['in-research', 'specs', 'In research', 'More calls. Same you.', 'You already know how to do this. You just can’t be on forty calls at once.', 'Can you run the calls and leave the thinking to me?', [
    steps('What stays with you', [['The question', 'You write it, or we draft it and you fix it. Nothing goes out without your okay.'], ['The sort', 'Move an answer to another pile, split a reason, rename it. It’s your study.'], ['The meaning', 'We’ll tell you what people said. You know what your company is ready to hear.']]),
    steps('What we take off your plate', [['Finding a time', 'Nobody has to agree on a slot. The call happens when they’re free.'], ['The fortieth call', 'It gets the same patience as the first. That’s hard for a person at 6 pm.'], ['The typing', 'Every word, with the second it was said and the recording under it.']]),
    list('Things you’ll want to ask us', ['How were they picked? <a href="#people">By chance, from your list.</a>', 'What did you throw out? <a href="#who-checks">You can see the bin.</a>', 'How does a quote become a finding? <a href="#map">Eight beads on a string.</a>', 'What are you bad at? <a href="#limits">We wrote it down.</a>']),
    text('What we’d never say', 'That you don’t need researchers any more. Someone has to know which question is worth asking.'),
  ]],
  ['in-agency', 'plane', 'At an agency', 'Win the pitch with someone else’s voice.', 'Preferably the client’s customer. Preferably saying the thing you’ve been trying to say since slide four.', 'Did they get the ad?', [
    steps('What lands on your desk', [['“We pitch in two weeks.”', 'We call people who buy the category. You walk in having listened to more customers than the client has this year.'], ['“The client hates the line.”', 'Fine. What did people think it said? <a href="#use-pack">Test an ad or a pack</a>'], ['“Did it work?”', 'We call after the campaign and ask what they remember. Bring a cushion.']]),
    list('Good first questions', ['Did they get the ad?', 'What does this category get wrong about them?', 'What would they never say in a focus group?', 'Which word would they use?']),
    talk([A, 'What was the ad about?'], [T, 'A dog.'], [A, 'What was it selling?'], [T, 'Does the dog do anything else?']),
    text('What you walk away with', 'An insight you can play out loud. It’s yours to present. We’re happy at the back of the room.'),
  ]],
  ['in-fund', 'abacus', 'At a fund', 'The founder says they love it. Do they?', 'Reference calls come from the founder’s phone book. Ours come from the customer list, by chance.', 'Would these customers miss the product?', [
    steps('What lands on your desk', [['“Is the love real?”', 'We ask what they’d do if it vanished tomorrow. Then we wait.'], ['“Why do people leave?”', 'We call the ones who left, which is the call nobody offers you. <a href="#use-leave">Win them back</a>'], ['“Can they charge more?”', 'We find where people flinch, and why. <a href="#use-price">Set a price</a>']]),
    list('Good first questions', ['Would these customers miss the product?', 'What did they use before, and would they go back?', 'Who else did they nearly choose?', 'What do they put up with?']),
    talk([A, 'What would you do if it shut down tomorrow?'], [T, 'I’d be upset.'], [A, 'And then?'], [T, 'And then I’d use the other one.']),
    text('How it works with a company you don’t own yet', 'The company has to agree and share its customer list. If they’d rather not, that’s an answer of a kind.'),
  ]],
  ['the-founder', 'daruma', 'The founder', 'You used to know every customer by name.', 'Then it worked, and now you know them as a chart. We can give you a few of them back.', 'What am I getting wrong?', [
    steps('What keeps you up', [['“What am I getting wrong?”', 'We ask your customers. They’re kinder than your board and more specific.'], ['“Is it the product or the price?”', 'People say price first. It’s a polite way to end a call. So we ask what they bought instead. <a href="#use-price">Set a price</a>'], ['“What do I build next?”', 'Whatever they’re already doing badly with a notebook, a screenshot and a cousin. <a href="#use-idea">Test an idea</a>']]),
    list('Good first questions', ['What am I getting wrong?', 'What do they tell a friend when they explain us?', 'What did they expect that they didn’t get?', 'Why did the first hundred stay?']),
    text('One thing to try', 'Write down why you think people leave. Seal it. Then open it after the calls. A daruma gets its second eye when the wish comes true. Yours might take a while.'),
    text('What it takes from you', 'One question, a list you’re allowed to use, and half an hour to argue about the wording.'),
  ]],
]

const sells = [
  ['sell-food', 'soy', 'Food and drink', 'Why try one flavour and stop?', 'Everyone will tell you it was tasty. That’s manners. Ask what’s for dinner tomorrow.', 'Why try one flavour and stop?', [
    steps('Where the reason hides', [['In the fridge', 'Half a pack at the back, from March. Nobody mentions it until you ask for a photo.'], ['In who’s cooking', 'The one who buys, the one who cooks and the one who complains may be three people.'], ['In the second purchase', 'The first one is curiosity. The second one is the review.']]),
    list('What we’d ask', ['When did you finish it? Did you finish it?', 'What did you have it with?', 'Who didn’t like it?', 'What do you buy when there’s guests?']),
    talk([A, 'Did you like the mango one?'], [T, 'Very nice.'], [A, 'Did you buy it again?'], [T, 'It’s still there.']),
    more('Start here', [['use-who', 'Know who buys'], ['use-pack', 'Test an ad or a pack'], ['use-shop', 'Ask the shopkeeper']]),
  ]],
  ['sell-beauty', 'lipstick', 'Beauty', 'Did it look the same at home?', 'In the shop light it was perfect. Then she got into the lift.', 'Did it look the same at home?', [
    steps('Where the reason hides', [['In the bathroom', 'What’s at the front of the shelf gets used. We’d like to see the shelf.'], ['In the shade name', 'She’s buying the one her friend wears. She doesn’t know what it’s called, and neither does your search bar.'], ['In the day three skin', 'People blame the new thing. Sometimes they’re right. Sometimes it was the biryani.']]),
    list('What we’d ask', ['Did it look the same at home?', 'Who did you copy?', 'What’s next to it on the shelf?', 'What did you go back to?']),
    talk([A, 'Why did you go back to the old one?'], [T, 'The new one is better.'], [A, 'But you went back.'], [T, 'The new one is for functions.']),
    text('A line we don’t cross', 'If someone tells us a product hurt their skin, that goes to your care team that day. It’s a complaint first and a finding later.'),
    more('Start here', [['use-pack', 'Test an ad or a pack'], ['use-leave', 'Win them back'], ['use-price', 'Set a price']]),
  ]],
  ['sell-fashion', 'spool', 'Fashion', 'Why did they send it back?', 'The form says “size issue”. The form has four options and “it made me look like my uncle” isn’t one.', 'Why did they send it back?', [
    steps('Where the reason hides', [['In front of the mirror', 'Between opening the parcel and closing it again, there are about two minutes. That’s the call.'], ['In the photo', 'What did they expect, and which picture made them expect it?'], ['In the pile on the chair', 'They kept it, and they’ve never worn it. Your returns sheet thinks that’s a win.']]),
    list('What we’d ask', ['Where were you going to wear it?', 'What did you wear instead?', 'Who did you show it to? What did they say?', 'Which size do you take in the brand you trust?']),
    talk([A, 'What was wrong with the size?'], [T, 'Size was okay.'], [A, 'You picked “size issue”.'], [T, 'It was the first one on the list.']),
    more('Start here', [['use-leave', 'Win them back'], ['use-who', 'Know who buys'], ['use-app', 'Fix the app']]),
  ]],
  ['sell-app', 'phone', 'An app', 'What were they doing when they deleted it?', 'Usually making space for photos of a wedding. But why yours, and not the other forty?', 'What were they doing when they deleted it?', [
    steps('Where the reason hides', [['In the first five minutes', 'They came to do one thing. Did they get to do it before you asked for their birthday?'], ['In whose phone it is', 'Three people may share it. One of them turned off your notifications.'], ['In what they do instead', 'A notebook, a WhatsApp group with only themselves in it. That’s your competition.']]),
    list('What we’d ask', ['What did you want to get done that day?', 'What did you do after you closed it?', 'Which app would you never delete?', 'What did you tell your friend it does?']),
    talk([A, 'Why did you delete it?'], [T, 'Storage.'], [A, 'What did you keep?'], [T, 'The other one. It remembers me.']),
    more('Start here', [['use-app', 'Fix the app'], ['use-idea', 'Test an idea'], ['use-track', 'Track the brand']]),
  ]],
  ['sell-health', 'capsules', 'Health', 'What made them put it off?', 'People don’t skip it because they don’t care. There’s a cost, a cousin with advice, and a waiting room.', 'What made them put it off?', [
    steps('Where the reason hides', [['In who decided', 'The patient, the son paying, the neighbour who had the same thing. Ask who they asked.'], ['In the instructions', 'Two after food. Which food? Lunch at four?'], ['In the week they felt better', 'That’s often when they stop.']]),
    list('What we’d ask', ['What made you go that day, and not the week before?', 'What did you do first, before you saw anyone?', 'What part did you not understand?', 'Who reminds you?']),
    talk([A, 'What made you wait?'], [T, 'It wasn’t that bad.'], [A, 'What made you go in the end?'], [T, 'My daughter booked it and told me in the car.']),
    text('Extra careful here', 'Our AI gives no medical advice, ever. If someone sounds like they need help now, it stops the study and tells them to call their doctor or 112. We ask for less, keep less, and your own team approves every question.'),
    more('Start here', [['use-leave', 'Win them back'], ['the-call', 'What the call is like'], ['limits', 'What this can’t do']]),
  ]],
  ['sell-money', 'coins', 'Money', 'What part didn’t they trust?', 'They filled in eleven boxes and stopped at the twelfth. Something in there smelled funny.', 'What part didn’t they trust?', [
    steps('Where the reason hides', [['In the small print', 'They didn’t read it. They saw how long it was, and that was enough.'], ['In a story they heard', 'Someone’s uncle, some app, some money. True or not, it’s in the room.'], ['In the word itself', '“Tenure.” “Premium.” “KYC pending.” People don’t say they’re lost. They say “later”.']]),
    list('What we’d ask', ['What were you worried would happen?', 'Who did you ask before you said yes?', 'Tell me what you think you bought.', 'Where do you keep the papers?']),
    talk([A, 'What do you think it costs?'], [T, 'It’s free.'], [A, 'Did anyone say that?'], [T, 'They said “no hidden charges”. So there’s charges.']),
    text('What we never ask for', 'No card number, no OTP, no PIN, no password, no balance. The AI says so at the start. If a caller ever does ask, hang up, because it isn’t us.'),
    more('Start here', [['use-app', 'Fix the app'], ['use-idea', 'Test an idea'], ['questions', 'How we write a question']]),
  ]],
  ['sell-travel', 'suitcase', 'Travel', 'Who else did they look at?', 'Nine tabs, two sleepy arguments, one cousin who “knows a guy”. Then a booking, and it wasn’t yours.', 'Who else did they look at?', [
    steps('Where the reason hides', [['In the ninth tab', 'You were open in the third. What did the ninth one have?'], ['In who has the veto', 'One person plans it. Another one says “is there a western toilet?”'], ['In the ride back', 'What they say on the last day is the review. What they post is the nice photo.']]),
    list('What we’d ask', ['What did you search for first?', 'Who had to agree?', 'What nearly made you cancel?', 'What did you tell people when you got back?']),
    talk([A, 'What made you pick them?'], [T, 'They answered the phone.']),
    more('Start here', [['use-price', 'Set a price'], ['use-leave', 'Win them back'], ['use-cities', 'Listen in many cities']]),
  ]],
]

export const GROUPS = [['How we work', work], ['Use it to', uses], ['Your job', jobs], ['What you sell', sells]]
export const PAGES = new Map(GROUPS.flatMap(([group, l]) => l.map(([id, pic, name, title, lead, q, blocks], i) => [id, { id, pic, name, title, lead, q, blocks, group, next: l[(i + 1) % l.length][0] }])))
