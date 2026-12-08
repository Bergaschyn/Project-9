import { Component } from 'react';
import type { ReactNode } from 'react';
export default class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){
    if(this.state.failed)return <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center"><h1 className="text-xl font-bold">Halaman gagal dimuat</h1><p className="text-muted">Coba muat ulang. Jika tetap gagal, periksa log browser dan server.</p><button onClick={()=>window.location.reload()} className="rounded-lg bg-accent px-5 py-3 text-ink">Muat ulang</button></main>;
    return this.props.children;
  }
}
