export type Memo = {
  name: string;
  creator: string;
  content: string;
  displayTime: string;
  visibility: string;
  state: string;
  parent?: string;
}

export type ListMemosResponse = {
  memos: Memo[]
}
