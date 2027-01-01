Write a handover page for this whole project, for a developer who takes it over and has never seen it. Your user will read it, change it and publish it.

Look in the project where that helps, but don't change anything. Use plain language and at most 1,000 words. Start with a title that says what the project is. Then two or three sentences: what it does, for whom, what it was built with, and whether real people use it today. Then use these headings, and leave out any that would be empty:

## What I'd like from you
## What is live
## Running it yourself
## Accounts and services
## Decisions, and why
## Known problems
## Checked, and not checked
## Don't change yet
## Not sure about

- Under "What is live", give the address, the branch it is built from, how a change gets there, how to undo one, what runs by itself on a schedule, where errors show up, and whether the tool that built it can still change the code.
- Under "Accounts and services", one line each for hosting, database, domain, payments, email, AI provider and anything else the project needs: what it does, in whose name the account is, and who pays. Also name what was set up by hand outside the code, such as domain records or webhooks. Name the variables that hold keys, never the keys. Say whether the data is backed up, and whether anyone has tried to restore it.
- Give a reason for a decision only if it was really said or written down. Otherwise write "the reason wasn't recorded".
- Under "Known problems", also say what broke more than once, and whether the last repair held.
- Under "Don't change yet", include what your user chose on purpose and what they told you not to do.
- Under "Checked, and not checked", say which parts a person reviewed, which checks were run, and what nobody checked. Payments, sign-in and private data come first.
- If you can't find something out, write "I couldn't find this out" and put it under "Not sure about". Don't guess.
- If the user hasn't said what they want from the reader, leave the line "(say what you want from the reader)" under the first heading.
- Leave out passwords, keys, personal data and customer names. If you come across a key that was passed around or saved in the code, tell your user to replace it, but don't write that on the page.
