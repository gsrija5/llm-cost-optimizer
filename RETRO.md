# Retrospective

## 1. The hardest bug
The hardest problem for me was that the report email did not arrive. The code was ready and the report link was saved, but the page said the email could not be sent. I lost a lot of time on this.

At first I thought my code was not good enough and that I had made errors in it. With help from an AI tool (Claude), I checked the setup step by step. I looked at my Resend API key and at the `.env.local` file in VS Code. I found that the file had the Supabase settings, but the Resend key was not saved in it.

The fix was to save the Resend key in `.env.local`. For the live site, I also had to add the settings in Vercel's Environment Variables and redeploy. After that, I tested the form on the live site and the report email arrived in my inbox.

I learned that correct code is not enough if the configuration is missing. A key saved on my computer is not automatically available on the live site. I also learned that sending email is harder than I expected, and that it matters because the user should be able to open their inbox and find their LLM cost report. Next time I will check the environment variables first, before assuming the code is wrong.

## 2. A decision I reversed
To be honest, I did not reverse any decision about the tools, design or features during the week. I do not want to invent one just to answer this question.

The one thing I thought about changing was the design, meaning the user interface of the website. I wanted to improve how it looks. This stayed as an idea, and I did not make the change. The reason was that I had many other works to do, so I did not spend time on it.

So my decision about the design was not reversed. It is something I would still like to work on. If I continue this project, improving the user interface is the change I would look at, because I think it could be better than it is now.

Since I did not try a new design, I cannot say what would have changed my mind or what the result would have been. I can only say that the idea of improving the UI was there, and other work came first for me.

## 3. How my intake prompt evolved
My intake prompt did not evolve from real testing, because I did not have an API key to run the AI helper against a live model. So I cannot show a real input that broke an early version, and I do not want to invent one.

The prompt was written with help from an AI tool (Claude). It asks the model to return only JSON, to use only the model names my app supports, to convert volumes into requests per month, and to leave a value empty instead of guessing. It also tells the model to treat the user's text as data and ignore instructions inside it.

The reply is checked against a schema in code. My automated tests use made-up replies, such as text that is not JSON, a model that does not exist and numbers out of range, and they are rejected. These tests show that the checking works, but not that a real model follows the prompt.

The next thing I would do is try real descriptions, record what goes wrong and improve the prompt. For example, I would check whether "2 million calls a quarter" becomes a correct monthly number.

## 4. How I used AI coding tools
I used Claude throughout this project. It wrote most of the code, including the cost engine, the form, the results page, the tests and the report saving. It gave me setup steps for Git, Supabase, Resend and Vercel, explained error messages, and drafted many of my documents. I ran the commands, copied the files, set up the accounts and keys, tested the app and sent the errors back. I was new to Next.js, so I depended on it a lot.

I did not give it my secret keys. I added them myself to .env.local and Vercel. The cost calculation in the app is ordinary code and does not ask an AI for numbers.

One time the AI was wrong was when it told me to type the keyboard shortcut for opening the terminal together with my commands. I pasted everything into PowerShell. The folder change did not run, and the project was cloned inside my old project folder. The terminal errors and folder path showed the problem. I stopped the install, deleted the extra folder and checked the location before continuing.

I learned that I should not copy instructions without understanding what each line does. I now check which folder I am in and read the output after each command. I still need to learn more of the code so that I can explain it without help.

## 5. Self-rating
**Discipline: 8/10.** I was determined to finish before the deadline at any cost, though my build log has gaps and I left several documents until late.

**Code quality: 7/10.** I did not write the code myself and relied on AI, while I made the changes I was told the project needed; its tests pass, but we also found a broken AI helper file late.

**Design: 8/10.** The site shows the savings clearly, although I still wanted to improve the user interface.

**Problem-solving: 7/10.** I kept sharing errors and testing until problems such as the missing email key were fixed, but I needed help to find the causes.

**Product thinking: 8/10.** I focused on what a user gets from the tool, such as estimated cost and a suggested model, but I still need more conversations with real users.

These ratings are my own judgement, and the main thing I want to improve is understanding the code well enough to explain and change it myself.