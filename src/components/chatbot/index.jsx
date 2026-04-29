import React, { useState } from "react";
import ChatTrigger from "./ChatTrigger";
import ChatPane from "./ChatPane";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <>
      <ChatTrigger isOpen={isOpen} onClick={() => setIsOpen(true)} />
      <ChatPane 
        isOpen={isOpen} 
        setIsOpen={setIsOpen} 
        isMinimized={isMinimized} 
        setIsMinimized={setIsMinimized} 
      />
    </>
  );
}
