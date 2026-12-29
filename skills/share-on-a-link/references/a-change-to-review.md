Write a page about this change for someone who reviews it, and who shouldn't have to work out your reasons from the code. Your user will read it, change it and publish it.

Use plain language and at most 500 words. Start with a title that says what is different now for whoever uses it. Then two or three sentences: what was wrong or missing, what the change does, and what it leaves alone. Then use these headings. Always keep the first two, and leave out any other that would be empty:

## What I checked myself
## What I don't understand yet
## Decisions, and why
## What could break
## Tests
## Where to look

- Under the first heading, write only the line "(say what you have checked yourself)", and under the second only the line "(say what is still unclear to you)". Your user answers both in their own words. Don't do it for them.
- Under "Decisions, and why", begin with the one that most needs a second pair of eyes. Say what else was possible. Give a reason only if it was said in this session. Otherwise write "the reason wasn't recorded".
- Under "What could break", begin with the worst. Say who would notice it, and how to undo the change.
- Under "Tests", name each one that was really run and its result, and say plainly what nobody tested.
- Under "Where to look", give the address of the change, and the files in the order in which to read them. Say which ones were only moved or generated.
- If this conversation was summarised along the way, or part of the work happened in another session, say so at the end.
- Leave out praise, and whatever the code says by itself.
- Leave out passwords, keys, personal data, customer names, and remarks that aren't about the work.
