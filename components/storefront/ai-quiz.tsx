"use client";

import { Bot, RotateCcw, Sparkles, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { aiQuizApi, getApiErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { AiQuizRecommendation } from "@/lib/types";
import { cn } from "@/lib/utils";

interface QuizQuestion {
  id: "players" | "difficulty" | "theme" | "vibe";
  prompt: string;
  options: string[];
}

const questions: QuizQuestion[] = [
  {
    id: "players",
    prompt: "Скільки людей зазвичай грає за вашим столом?",
    options: ["Соло або удвох", "3-4 гравці", "Велика компанія"],
  },
  {
    id: "difficulty",
    prompt: "Яка складність буде комфортною?",
    options: ["Легка", "Середня", "Висока"],
  },
  {
    id: "theme",
    prompt: "Яка тема звучить найцікавіше?",
    options: ["Природа", "Середньовіччя", "Залізниці", "Асоціації"],
  },
  {
    id: "vibe",
    prompt: "Якого настрою партії хочеться?",
    options: ["Спокійна", "Змагальна", "Сюжетна"],
  },
];

type Answers = Partial<Record<QuizQuestion["id"], string>>;

export function AiQuiz() {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [recommendations, setRecommendations] = useState<AiQuizRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isComplete = step >= questions.length;
  const activeQuestion = questions[step];

  useEffect(() => {
    if (!isComplete || !answers.players || !answers.difficulty || !answers.theme || !answers.vibe) {
      return;
    }

    let isActive = true;
    const requestBody = {
      players: answers.players,
      difficulty: answers.difficulty,
      theme: answers.theme,
      vibe: answers.vibe,
      limit: 3,
    };

    queueMicrotask(() => {
      if (!isActive) {
        return;
      }

      setIsLoading(true);
      setError("");

      aiQuizApi
        .getRecommendations(requestBody)
        .then((response) => {
          if (isActive) {
            setRecommendations(response.recommendations);
          }
        })
        .catch((requestError: unknown) => {
          if (isActive) {
            setError(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
          }
        })
        .finally(() => {
          if (isActive) {
            setIsLoading(false);
          }
        });
      });

    return () => {
      isActive = false;
    };
  }, [answers, isComplete]);

  const selectOption = (value: string) => {
    if (!activeQuestion) return;

    setAnswers((current) => ({ ...current, [activeQuestion.id]: value }));
    setStep((current) => current + 1);
  };

  const resetQuiz = () => {
    setAnswers({});
    setStep(0);
    setRecommendations([]);
    setError("");
  };

  return (
    <Card className="overflow-hidden border-amber-300/40 bg-gradient-to-br from-zinc-950 via-zinc-900 to-stone-900 text-white shadow-2xl">
      <CardHeader className="border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-amber-400 text-zinc-950">
            <Sparkles className="size-5" />
          </span>
          <div>
            <CardTitle className="text-white">Цифровий консультант</CardTitle>
            <p className="text-sm text-zinc-400">
              Дайте кілька відповідей і отримайте персональну добірку.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="space-y-3">
          <ChatBubble role="ai">
            {isComplete
              ? "Готово. Я підібрав три настільні ігри під ваш запит."
              : activeQuestion.prompt}
          </ChatBubble>

          {questions.slice(0, step).map((question) => (
            <ChatBubble key={question.id} role="user">
              {answers[question.id]}
            </ChatBubble>
          ))}
        </div>

        {!isComplete ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {activeQuestion.options.map((option) => (
              <Button
                key={option}
                type="button"
                variant="secondary"
                className="h-auto justify-start rounded-xl bg-white/10 px-4 py-3 text-left text-white hover:bg-amber-400 hover:text-zinc-950"
                onClick={() => selectOption(option)}
              >
                {option}
              </Button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {isLoading ? <p className="text-sm text-zinc-300">Підбираю рекомендації...</p> : null}
            {error ? <p className="text-sm text-red-200">{error}</p> : null}
            <div className="grid gap-3 md:grid-cols-3">
              {recommendations.map(({ product }) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group rounded-2xl border border-white/10 bg-white/[0.06] p-3 transition-all hover:-translate-y-1 hover:bg-white/[0.1]"
                >
                  <div className="relative mb-3 aspect-[4/5] overflow-hidden rounded-xl">
                    <Image
                      src={product.image}
                      alt={`Рекомендація настільної гри ${product.name}`}
                      fill
                      sizes="(min-width: 768px) 16vw, 60vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-2">
                    <Badge variant="warm">{product.difficultyLabel}</Badge>
                    <h3 className="font-semibold leading-tight">{product.name}</h3>
                    <p className="text-sm text-zinc-400">{formatCurrency(product.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              className="rounded-xl border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
              onClick={resetQuiz}
            >
              <RotateCcw className="size-4" />
              Пройти ще раз
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ChatBubble({
  children,
  role,
}: {
  children: React.ReactNode;
  role: "ai" | "user";
}) {
  const isAi = role === "ai";

  return (
    <div className={cn("flex items-start gap-2", !isAi && "justify-end")}>
      {isAi ? (
        <span className="mt-1 flex size-8 items-center justify-center rounded-full bg-amber-400 text-zinc-950">
          <Bot className="size-4" />
        </span>
      ) : null}
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6",
          isAi ? "rounded-tl-md bg-white/10 text-zinc-100" : "rounded-tr-md bg-amber-400 text-zinc-950"
        )}
      >
        {children}
      </div>
      {!isAi ? (
        <span className="mt-1 flex size-8 items-center justify-center rounded-full bg-white/10 text-white">
          <User className="size-4" />
        </span>
      ) : null}
    </div>
  );
}
