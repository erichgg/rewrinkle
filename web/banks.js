// Written content for the word games. Add lines freely; the games pick up whatever is here.
// Items are tracked by their first field, so changing it makes the item count as new.

const lines = text => text.trim().split('\n').map(l => l.split('|').map(s => s.trim()));

// tier (1 common to 4 rare) | word | definition
export const TIP = lines(`
1|deadline|The latest time by which something must be finished
1|compromise|A settlement where each side gives something up
1|appetite|A natural desire to eat
1|souvenir|An object kept as a reminder of a place you visited
1|rehearse|To practice a performance before giving it
1|evidence|Facts that show whether something is true
1|priority|The thing that should be dealt with first
1|boundary|A line marking where one area ends and another begins
1|temporary|Lasting for only a limited time
1|anniversary|The yearly return of the date of a past event
1|generous|Willing to give more than is expected
1|reluctant|Unwilling and hesitant to do something
1|fragile|Easily broken or damaged
1|estimate|A rough calculation of an amount
1|postpone|To move an event to a later time
1|curious|Eager to learn or know something
1|ancestor|A person you're descended from
1|horizon|The line where the land or sea seems to meet the sky
1|obstacle|Something that blocks your way
1|genuine|Truly what it's claimed to be; not fake
1|rumor|A story passed around without proof that it's true
1|reputation|What people generally think of someone
1|drought|A long period with little or no rain
1|receipt|A written record showing something was paid for
1|sarcasm|Mocking words, often the opposite of what's meant
2|procrastinate|To keep putting off something you ought to do
2|ambiguous|Having more than one possible meaning
2|meticulous|Very careful about small details
2|nostalgia|A fond longing for the past
2|hypocrite|Someone who acts against the beliefs they claim to hold
2|redundant|No longer needed because something else already does the job
2|contagious|Spread from one person to another by contact
2|spontaneous|Done on impulse, without planning
2|skeptical|Doubtful that something is true
2|chronological|Arranged in the order in which things happened
2|inevitable|Certain to happen; impossible to avoid
2|mediocre|Only average; not very good
2|plagiarism|Presenting someone else's work as your own
2|coincidence|Two events happening together by chance
2|eloquent|Fluent and persuasive in speaking or writing
2|obsolete|Out of date and no longer used
2|collaborate|To work together on a shared project
2|consensus|General agreement among a group
2|resilient|Able to recover quickly from difficulty
2|hypothesis|A proposed explanation that can be tested
2|superficial|Concerned only with the surface; not deep
2|persistent|Continuing firmly in spite of difficulty
2|incentive|Something that encourages a person to act
2|vulnerable|Open to attack or harm
2|tedious|Tiresome because it's long, slow, or dull
2|anonymous|Made or done by someone whose name isn't known
2|counterfeit|Made as an exact imitation in order to deceive
2|sabotage|To damage something deliberately so it fails
2|deteriorate|To become steadily worse
2|stubborn|Refusing to change your mind or course
3|pragmatic|Guided by practical results rather than theory
3|candid|Frank and honest, even when it's uncomfortable
3|catalyst|Something that sets off or speeds up a change
3|scapegoat|A person blamed for the faults of others
3|ephemeral|Lasting for a very short time
3|benevolent|Kind and wishing to do good
3|tangible|Real enough to be touched
3|lethargic|Lacking energy; sluggish
3|alleviate|To make pain or a problem less severe
3|arbitrary|Based on whim or chance rather than reason
3|conundrum|A confusing problem that's hard to solve
3|exacerbate|To make a bad situation worse
3|frugal|Careful not to spend more than needed
3|gullible|Easily fooled or tricked
3|impartial|Treating all sides equally; not biased
3|mitigate|To make something harmful less serious
3|novice|A person new to an activity
3|paradox|A statement that seems to contradict itself yet may be true
3|precedent|An earlier decision used as a guide for later ones
3|reciprocate|To give or feel something in return
3|scrutinize|To examine something closely and critically
3|ubiquitous|Seeming to be everywhere at once
3|vindicate|To clear someone of blame or suspicion
3|zealous|Showing great energy and devotion to a cause
3|ostracize|To shut someone out of a group
3|euphemism|A mild phrase used in place of a harsh one
3|hindsight|Understanding of an event only after it has happened
3|innate|Present from birth; not learned
3|feasible|Possible to do without much difficulty
3|unanimous|Agreed to by everyone, with no one against
4|equivocate|To speak vaguely on purpose to avoid committing
4|laconic|Using very few words
4|gregarious|Fond of company; sociable
4|taciturn|Saying little by nature; reserved
4|capricious|Given to sudden changes of mood or behavior
4|perfunctory|Done with minimum effort, as a mere duty
4|magnanimous|Generous and forgiving toward a rival
4|sycophant|A person who flatters the powerful to gain favor
4|intransigent|Refusing to change your views or agree
4|esoteric|Understood by only a small, specialized group
4|cacophony|A harsh mixture of loud, clashing sounds
4|assuage|To make an unpleasant feeling less intense
4|garrulous|Excessively talkative, especially about trivial things
4|obfuscate|To make something deliberately unclear
4|penchant|A strong liking or habit
4|recalcitrant|Stubbornly resisting authority
4|spurious|False or fake, though seeming genuine
4|verbose|Using more words than needed
4|tenacious|Holding on firmly; not letting go
4|anachronism|Something placed in a time where it doesn't belong
4|quixotic|Idealistic to the point of being unrealistic
4|soporific|Tending to make you sleepy
4|juxtapose|To place side by side in order to compare
4|panacea|A supposed cure for every problem
4|acrimonious|Angry and bitter, as in a dispute
4|serendipity|Finding something good by happy accident
`);

// tier | sentence with ___ | right word | other choices, comma separated | why
export const USAGE = lines(`
1|The new schedule won't ___ your vacation.|affect|effect|"Affect" is the verb: to influence. "Effect" is usually the result.
1|The medicine had an immediate ___.|effect|affect|"Effect" is the noun: a result.
1|I'd rather walk ___ drive.|than|then|"Than" compares. "Then" is about time.
1|___ going to be late again.|They're|Their,There|"They're" is short for "they are".
1|The dog wagged ___ tail.|its|it's|"Its" shows possession. "It's" means "it is".
1|Please ___ this letter to the post office when you leave.|take|bring|"Take" moves away from here. "Bring" moves toward here.
1|Did you ___ your keys?|lose|loose|"Lose" is to misplace. "Loose" is not tight.
1|Everyone came ___ Marcus.|except|accept|"Except" means excluding. "Accept" is to receive.
1|She gave me some good ___.|advice|advise|"Advice" is the noun. "Advise" is the verb.
1|The store is ___ the bank.|past|passed|"Past" is a position or time. "Passed" is the verb.
1|I have ___ meetings on Fridays.|fewer|less|"Fewer" is for things you can count.
1|Between you and ___, it was a bad movie.|me|I|After a preposition like "between", use "me".
2|We need to ___ that the doors are locked.|ensure|insure|"Ensure" means make certain. "Insure" is about insurance.
2|His silence seemed to ___ that he agreed.|imply|infer|The speaker implies. The listener infers.
2|From her tone, I could ___ that she was upset.|infer|imply|The listener infers. The speaker implies.
2|The wine is a perfect ___ to the cheese.|complement|compliment|A complement completes. A compliment is praise.
2|The ___ reason he left was money.|principal|principle|"Principal" means main. A principle is a rule or belief.
2|She stuck to her ___ and refused.|principles|principals|Principles are beliefs. A principal runs a school.
2|I was about to ___ to the next topic.|proceed|precede|"Proceed" means go on. "Precede" means come before.
2|The car was completely ___ at the light.|stationary|stationery|"Stationary" is not moving. "Stationery" is paper.
2|I ___ down for an hour after lunch yesterday.|lay|laid,lied|The past tense of "lie" (recline) is "lay".
2|Please ___ the box on the table.|lay|lie|You lay something down. You lie down yourself.
2|He was ___ to admit he was wrong.|loath|loathe|"Loath" means unwilling. "Loathe" is to hate.
2|The committee will ___ three members to the board.|appoint|anoint|"Appoint" is to assign to a role. "Anoint" is ceremonial.
2|The lawyer tried to ___ a response from the witness.|elicit|illicit|"Elicit" draws out. "Illicit" means illegal.
2|To ___ did you send the invoice?|whom|who|"Whom" is the object: you sent it to him.
2|It's a ___ issue, so be tactful.|sensitive|sensible|"Sensitive" is delicate. "Sensible" is reasonable.
3|The judge was ___, with no stake in the case.|disinterested|uninterested|"Disinterested" is impartial. "Uninterested" is bored.
3|New York ___ five boroughs.|comprises|composes|The whole comprises the parts.
3|She's a ___ writer who has published 40 novels.|prolific|profligate|"Prolific" is highly productive. "Profligate" is wasteful.
3|The course has six ___ units, each taught on its own.|discrete|discreet|"Discrete" means separate. "Discreet" means tactful.
3|I trust him to be ___ about the surprise.|discreet|discrete|"Discreet" means careful with secrets.
3|He ___ the rules whenever it suits him.|flouts|flaunts|To flout is to openly ignore. To flaunt is to show off.
3|She loves to ___ her new watch.|flaunt|flout|To flaunt is to show off.
3|The senator tried to ___ the angry crowd.|appease|appraise|To appease is to calm someone down. To appraise is to judge what something is worth.
3|Heavy rain left the town in ___ danger of flooding.|imminent|eminent|"Imminent" is about to happen. "Eminent" is distinguished.
3|He's an ___ surgeon, known worldwide.|eminent|imminent|"Eminent" means distinguished.
3|The scandal will ___ his career.|jeopardize|jettison|"Jeopardize" puts at risk. "Jettison" throws overboard.
3|His version of events was barely ___.|credible|credulous|"Credible" is believable. "Credulous" is too ready to believe.
3|Those ___ shoppers believe every ad.|credulous|credible|"Credulous" means too ready to believe.
3|The plan needs ___ changes, not cosmetic ones.|substantive|substantiated|"Substantive" is meaningful. "Substantiated" is proven.
3|The rule was ___ years ago, but no one follows it.|instituted|instigated|To institute is to establish. To instigate is to provoke.
3|I'm ___ to seafood, so none for me.|averse|adverse|"Averse" means disliking or against. "Adverse" means harmful.
3|The drug has few ___ reactions.|adverse|averse|"Adverse" means harmful.
4|His remarks were meant to ___ her fears.|allay|ally,alley|"Allay" means to calm.
4|She gave a ___ dismissal, barely looking up.|peremptory|preemptory,perfunctorily|"Peremptory" is commanding and allowing no argument.
4|Fame proved ___; he was forgotten in a year.|transitory|transitive|"Transitory" is short-lived.
4|His ___ speech put half the room to sleep.|turgid|turbid|"Turgid" is pompous and overblown. "Turbid" is cloudy.
4|The evidence served to ___ her story.|corroborate|collaborate|"Corroborate" is to support with evidence.
4|She's the ___ heir; no one can displace her.|apparent|presumptive|An heir apparent can't be displaced. An heir presumptive can.
4|The storm ___ the harbor town.|ravaged|ravished|"Ravage" is to devastate.
4|He wrote a ___ account, leaving out nothing.|exhaustive|exhausting|"Exhaustive" is complete. "Exhausting" is tiring.
4|A ___ of excuses followed.|torrent|torrid|A torrent is a flood. "Torrid" is very hot.
4|The witness gave ___ testimony, changing it twice.|inconsistent|inconsequential|"Inconsequential" means unimportant.
4|Her comment was ___ to the discussion and helped a lot.|germane|germinal|"Germane" means relevant.
`);

// tier | sentence with the wordy part in [brackets] | accepted one-word answers, comma separated
export const TRIM = lines(`
1|We stayed inside [due to the fact that] it was raining.|because,since,as
1|[At this point in time], the office is closed.|now,currently
1|She called [in order to] confirm the booking.|to
1|He arrived [prior to] the start of the meeting.|before
1|We'll decide [at a later date].|later
1|[In the event that] it snows, stay home.|if
1|They left [subsequent to] the speech.|after,following
1|The team [made a decision] to wait.|decided,chose
1|I [am of the opinion] that we should go.|think,believe
1|[A large number of] people signed up.|many
1|He [is in possession of] two cars.|has,owns
1|She speaks [on a daily basis] with clients.|daily
1|We [came to the conclusion] that it was broken.|concluded,decided
1|The report was [very large in size].|huge,large,big,enormous,massive
1|He drove [in a careful manner].|carefully
2|The new rule [has an effect on] everyone.|affects,impacts,influences
2|We talked [with regard to] the budget.|about
2|The manager [gave consideration to] the idea.|considered
2|[In spite of the fact that] he was tired, he ran.|although,though
2|The city [conducted an investigation of] the fire.|investigated
2|She [has the ability to] read music.|can
2|They [reached an agreement] on price.|agreed
2|[During the time that] you were out, he called.|while
2|The coach [provided assistance to] the rookie.|helped,assisted,aided
2|He [put an end to] the argument.|ended,stopped
2|The vote was postponed [for the reason that] few attended.|because,since,as
2|We need a [completely unanimous] vote.|unanimous
2|The two plans are [exactly identical].|identical
2|[In close proximity to] the station, there's a cafe.|near,by,beside
2|The lawyer [raised an objection] to the question.|objected
2|Send the form [as soon as possible].|now,promptly,immediately,soon,quickly
2|She [is in agreement] with the plan.|agrees
2|They discussed the [final outcome] of the trial.|outcome,result
3|The law [is applicable to] small firms.|covers,governs,affects,binds
3|The study [is an indication of] a trend.|indicates,suggests,shows,signals
3|He [made the acknowledgment] that he'd lied.|admitted,acknowledged,conceded,confessed
3|[With the exception of] Dana, everyone voted.|except,barring,besides,excepting
3|The two firms [entered into competition].|competed
3|The noise [served as a distraction to] him.|distracted
3|[In the absence of] a map, we guessed.|without,lacking
3|The mayor [expressed criticism of] the budget.|criticized,criticised
3|The rule [places a limitation on] spending.|limits,restricts,caps
3|He is [someone who has a lot of patience].|patient
3|The factory [brought about an increase in] output.|increased,raised,boosted
3|The company [took under advisement] our request.|considered,weighed
3|She answered [without any hesitation whatsoever].|immediately,instantly,promptly,readily
4|The witness [offered a contradiction to] his claim.|contradicted,disputed,refuted,rebutted
4|The memo [provides an explanation of] the delay.|explains,clarifies
4|[Notwithstanding the fact that] it's legal, it's wrong.|although,though,while
4|He [was the recipient of] three awards.|received,won,got,earned
4|The chairman [tendered his resignation].|resigned,quit
4|The design [is reliant upon] cheap steel.|requires,needs,uses
4|The two accounts [are not in agreement].|differ,disagree,conflict,clash,diverge
4|The panel [arrived at an estimate of] the cost.|estimated
4|She [has a tendency to interrupt] people.|interrupts
4|The board [effected the termination of] the contract.|terminated,ended,cancelled,canceled
4|The editor [performed a revision of] the draft.|revised,edited,rewrote
`);

export const ERRANDS = `apples batteries candles eggs flour garlic honey ink jam ketchup lemons matches napkins oranges pepper rice soap tea umbrella vinegar yogurt bread cheese butter coffee sugar salt pasta tomatoes onions carrots mushrooms bananas grapes peanuts almonds chocolate crackers cereal milk salmon chicken bacon sponge towels shampoo toothpaste razors tape scissors envelopes stamps pencils notebook hammer nails screws paint rope bucket gloves socks belt hat scarf mirror clock lamp pillow blanket kettle mug plates forks spoons basil ginger cinnamon celery spinach pickles mustard mayonnaise popcorn pretzels raisins olives broom ladder magnet whistle balloon ribbon marker stapler flashlight charger headphones`.split(' ');

export const NAMES = `Maya Owen Priya Theo Lena Marcus Ines Caleb Ruth Dmitri Nora Felix Amara Jonah Greta Hugo Leila Simon Tessa Victor Wendy Arlo Bianca Cyrus Delia Emmett`.split(' ');

export const JOBS = `plumber,teacher,pilot,baker,nurse,lawyer,florist,chef,barber,dentist,farmer,translator,electrician,librarian,architect,tailor,firefighter,accountant`.split(',');
export const HOBBIES = `plays chess,collects maps,runs marathons,keeps bees,paints landscapes,restores bikes,plays the cello,grows roses,goes fishing,makes pottery,climbs mountains,sings in a choir,breeds dogs,builds model trains,does crosswords,surfs,knits sweaters,brews beer`.split(',');

export const FIVES = `about above actor adapt admit adopt after agent agree alarm album alert alien alive allow angle ankle apart apple arena argue arise armor aside asset avoid awake award bacon badge basic beach beard began bench berry birth black blade blame blank blast blaze blend blind block bloom board bonus brain brake brand brave bread break brick bride brief bring broad broke brook brown brush build bunch burst cabin cable camel candy cargo carry catch cause chain chair chalk charm chart chase cheap check cheek chess chest chief child chill choir chord civic claim clash clean clear clerk click cliff climb clock close cloth cloud coach coast coral couch count court cover crack craft crane crash cream crisp cross crowd crown cruel crush curve cycle daily dairy dance delay depth diary diner ditch dizzy donor doubt dozen draft drain drama dream dress drift drill drink drive eager early earth eight elbow elder empty enemy enjoy enter equal error essay event exact extra faint faith false fancy fault feast fence fever field fifth fight final flame flash fleet float flood floor flour fluid focus force forge found frame fresh front frost fruit funny ghost giant glass globe glove grace grade grain grand grape graph grasp grass great green greet grief group guard guess guest guide habit happy harsh haste heart heavy hinge hobby honey honor horse hotel house human humor image inbox index inner input issue ivory jelly jewel joint judge juice knife knock label labor large laser later laugh layer learn lemon level light limit linen local logic loose lucky lunch magic major maple march match mayor medal metal meter might minor model money month moral motor mount mouse mouth movie music nerve never night noble noise north novel nurse ocean offer olive onion orbit order other outer owner paint panel paper party pasta patch pause peace pearl phone photo piano piece pilot pitch place plain plane plant plate point polar pound power press price pride print prize proof proud pulse punch quick quiet quilt radar radio raise ranch range rapid reach ready rebel reply rider ridge right river roast robot rough round route royal rural salad salty sauce scale scarf scene scent scope score scout sense serve seven shade shake shape share sharp sheep shelf shell shift shine shirt shock shore short sight silly skill skirt sleep slice slide small smart smell smile smoke snack solid solve sound south space spare spark speak speed spend spice spine split spoon sport staff stage stair stamp stand start steam steel stick stone store storm story stove straw sugar sunny sweet swing sword table taste teach thank thick think third thorn three throw thumb tiger tight timer title toast today token tooth topic torch total touch tough tower toxic trace track trade trail train treat trend trial tribe trick truck trust truth twist uncle under unity upper urban usual valid value vapor vault video visit vital vivid voice wagon waste watch water weigh whale wheat wheel white whole woman world worry worth wound wrist write yacht young youth zebra`.split(' ');
