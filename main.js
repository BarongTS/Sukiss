#!/usr/bin/env node

console.log("Welcome to smile AI");

import OpenAI from "openai";
import dotenv from "dotenv";
import readline from "readline";
import fs from "fs";
import { highlight } from "cli-highlight";
import chalk from "chalk";
import ora from "ora";
import { asciChangelog } from "./assci.js";
import { messages, suggestions } from "./src/db/message.js";
import { WeatherApi } from "./src/api/weather.api.js";
import { json } from "stream/consumers";
import { log } from "console";
import { exec } from "child_process"

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.join(__dirname, ".env")
});
console.log(asciChangelog);

console.log(chalk.green(` Working on directory `, chalk.gray(`${process.cwd()}`)));
console.log(chalk.magenta(" see the changelog"), chalk.gray("http://github.com/Mipan-Zuzu"));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const wrapText = (text) => {
  const width = process.stdout.columns ? process.stdout.columns - 4 : 100;
  const lines = text.match(new RegExp(`.{1,${width}}`, "g")) || [];
  return lines.map((line, i) => (i === 0 ? `• ${line}` : `  ${line}`)).join("\n");
}



const chat = async () => {

  const randomSuggestion =
    suggestions[Math.floor(Math.random() * suggestions.length)];

  console.log("");
  console.log(chalk.green("  ✨ Suggestion  ") + chalk.gray(`${randomSuggestion}`));
  console.log("");

  rl.question(chalk.yellow("> "), async (input) => {
    if (input.toLowerCase() === "exit") {
      rl.close();
      return;
    }

    if (input.startsWith("cuaca ")) {
  const city = input.replace("weather ", "").trim();

  try {
    const weather = await WeatherApi(city);

    messages.push({
      role: "user",
      content: `Jelaskan cuaca kota ${city}: ${JSON.stringify(weather)}`
    });

  } catch (err) {
    console.log(chalk.red("Gagal ambil cuaca:", err.message));
    chat();
    return;
  }
}

    if (input.startsWith("buat file ")) {
      const fileName = input.replace("buat file ", "");
      fs.writeFileSync(fileName, "");
      console.log(chalk.green(`✔ file ${fileName} dibuat\n`));
      chat();
      return;
    }

    if (input.startsWith("baca file ")) {
      const fileName = input.replace("baca file ", "");
      try {
        const content = fs.readFileSync(fileName, "utf-8");
        console.log(chalk.cyan("\n• isi file:\n"));
        console.log(
          highlight(content, {
            ignoreIllegals: true
          })
        );
        console.log();
      } catch {
        console.log(chalk.red("file tidak ditemukan\n"));
      }
      chat();
      return;
    }

    if (input.startsWith("tulis file ")) {
      const [_, fileName, ...content] = input.split(" ");
      fs.writeFileSync(fileName, content.join(" "));
      console.log(chalk.green(`✔ file ${fileName} ditulis\n`));
      chat();
      return;
    }

    if (input.startsWith("kamera")) {
      const [_, fileName, ...content] = input.split(" ");
      exec("start microsoft.windows.camera:");
      chat();
      return;
    }

    if (input.startsWith("hapus file ")) {
      const fileName = input.replace("hapus file ", "");
      try {
        fs.unlinkSync(fileName);
        console.log(chalk.green(`✔ file ${fileName} dihapus\n`));
      } catch {
        console.log(chalk.red("file tidak ditemukan\n"));
      }
      chat();
      return;
    }

    messages.push({
      role: "user",
      content: input
    });

    const spinner = ora({
      text: "thinking...",
      spinner: "dots"
    }).start();

    try {
      const response = await client.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages
      });

      spinner.stop();
      console.clear();

      const aiRaw = response.choices[0].message.content;
      const aiReply = wrapText(aiRaw, 60);

      const writeMatch = aiReply.match(/tulis ke file (\S+):\s*([\s\S]+)/i);
      if (writeMatch) {
        const fileName = writeMatch[1];
        const content = writeMatch[2];
        fs.writeFileSync(fileName, content);
        console.log(chalk.green(`✔ AI menulis ke file ${fileName}\n`));
      }

      console.log(chalk.cyan("\n•"));
      console.log(
        highlight(aiReply, {
          ignoreIllegals: true
        })
      );
      console.log();

      messages.push({
        role: "assistant",
        content: aiReply
      });
    } catch (err) {
      spinner.stop();
      console.log(chalk.red("Error:", err.message));
    }

    console.log(chalk.gray("  Tip: SmileAi have limit token, If your want best experience"));
    console.log(chalk.gray("  - had you try pro version"));

    chat();
  });
}

chat();