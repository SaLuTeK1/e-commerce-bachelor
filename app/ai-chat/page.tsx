"use client";

import { Bot, SendHorizonal, Sparkles, UserRound } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { chatApi } from "@/lib/api";
import type { Message, MessageRole } from "@/lib/types";
import { cn } from "@/lib/utils";

const chatConnectionError =
  "Сталася помилка при підключенні до консультанта. Спробуйте пізніше";

const initialMessages: Message[] = [
  {
    id: "welcome-message",
    role: "ai",
    text: "Вітаю! Я AI-консультант Desk&Dice. Опишіть, для кого шукаєте гру, і я підкажу напрямок.",
    createdAt: new Date(),
  },
];

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function AiChatPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isAiTyping, setIsAiTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isAiTyping]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedMessage = inputValue.trim();

    if (!trimmedMessage || isAiTyping) {
      return;
    }

    const userMessage: Message = {
      id: createMessageId(),
      role: "user",
      text: trimmedMessage,
      createdAt: new Date(),
    };

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setInputValue("");
    setIsAiTyping(true);

    try {
      const response = await chatApi.sendMessage({ message: trimmedMessage });

      const aiMessage: Message = {
        id: createMessageId(),
        role: "ai",
        text: response.text,
        createdAt: new Date(),
      };

      setMessages((currentMessages) => [...currentMessages, aiMessage]);
    } catch {
      const errorMessage: Message = {
        id: createMessageId(),
        role: "ai",
        text: chatConnectionError,
        createdAt: new Date(),
      };

      setMessages((currentMessages) => [...currentMessages, errorMessage]);
    } finally {
      setIsAiTyping(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100svh-9.5rem)] max-w-5xl flex-col px-0 sm:min-h-[calc(100svh-5rem)] sm:px-6 sm:py-8 lg:px-8">
      <Card className="flex flex-1 overflow-hidden rounded-none border-x-0 shadow-none sm:rounded-3xl sm:border-x sm:shadow-xl">
        <div className="flex min-h-0 flex-1 flex-col">
          <CardHeader className="border-b border-border/70 bg-card/95 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-amber-400 text-zinc-950 shadow-sm">
                <Sparkles className="size-5" />
              </span>
              <div>
                <CardTitle className="font-heading text-xl font-black">AI-Чат</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Консультант із настільних ігор у демо-режимі
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="min-h-0 flex-1 p-0">
            <ScrollArea className="h-full">
              <div className="space-y-4 px-4 py-5 sm:px-6" aria-live="polite">
                {messages.map((message) => (
                  <ChatBubble key={message.id} message={message} />
                ))}

                {isAiTyping ? (
                  <div className="flex items-start gap-2">
                    <Avatar role="ai" />
                    <div className="rounded-2xl rounded-tl-md bg-secondary px-4 py-3 text-sm text-secondary-foreground">
                      AI друкує...
                    </div>
                  </div>
                ) : null}

                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter className="border-t border-border/70 bg-card/95 p-3 sm:p-4">
            <form className="flex w-full items-center gap-2" onSubmit={handleSubmit}>
              <Input
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Напишіть, яку гру шукаєте..."
                aria-label="Повідомлення для AI-консультанта"
                className="h-11 rounded-full bg-background"
                disabled={isAiTyping}
              />
              <Button
                type="submit"
                size="icon-lg"
                className="size-11 rounded-full bg-amber-400 text-zinc-950 hover:bg-amber-300"
                disabled={!inputValue.trim() || isAiTyping}
                aria-label="Відправити повідомлення"
              >
                <SendHorizonal className="size-5" />
              </Button>
            </form>
          </CardFooter>
        </div>
      </Card>
    </div>
  );
}

function ChatBubble({ message }: { message: Message }) {
  const isAi = message.role === "ai";

  return (
    <div
      className={cn(
        "flex animate-in fade-in slide-in-from-bottom-2 items-start gap-2 duration-300",
        !isAi && "justify-end"
      )}
    >
      {isAi ? <Avatar role="ai" /> : null}
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm sm:max-w-[70%]",
          isAi
            ? "rounded-tl-md bg-secondary text-secondary-foreground"
            : "rounded-tr-md bg-primary/85 text-primary-foreground"
        )}
      >
        {message.text}
      </div>
      {!isAi ? <Avatar role="user" /> : null}
    </div>
  );
}

function Avatar({ role }: { role: MessageRole }) {
  const isAi = role === "ai";
  const Icon = isAi ? Bot : UserRound;

  return (
    <span
      className={cn(
        "mt-1 flex size-8 shrink-0 items-center justify-center rounded-full",
        isAi ? "bg-amber-100 text-amber-900" : "bg-primary/10 text-primary"
      )}
      aria-hidden="true"
    >
      <Icon className="size-4" />
    </span>
  );
}
