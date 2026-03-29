import { useEffect } from "react";

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | 社团招新智能匹配平台`;
  }, [title]);
}

