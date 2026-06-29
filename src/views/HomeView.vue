<template>
  <div class="home-page relative flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-white/38 dark:bg-slate-950/12">
    <div class="home-bg" aria-hidden="true">
      <div class="home-grid" />
      <div class="home-plate home-plate-a" />
      <div class="home-plate home-plate-b" />
      <div class="home-rule home-rule-a" />
      <div class="home-rule home-rule-b" />
      <div class="home-dots" />
    </div>

    <section class="relative z-10 flex flex-1 items-center justify-center px-4 pb-20 pt-14 text-center sm:px-6 lg:px-8">
      <div class="max-w-4xl">
        <h1 class="text-[2.55rem] font-semibold leading-[1.08] tracking-normal text-slate-950 dark:text-slate-50 sm:text-[4.75rem]">发现万物，连接世界。</h1>
        <p class="mx-auto mt-7 max-w-2xl text-[1.05rem] font-normal leading-8 text-slate-600 dark:text-slate-300 sm:text-[1.35rem] sm:leading-9">从影视、音乐到图书、游戏，每一条数据都有它的故事。</p>
      </div>
    </section>

    <footer class="relative z-10 border-t border-slate-200/80 bg-white/38 py-5 text-center text-sm text-slate-500 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/20 dark:text-slate-400">
      <a class="font-medium text-slate-600 transition hover:text-sky-700 dark:text-slate-300 dark:hover:text-sky-300" href="https://postman.com/somebyteorg/todb" target="_blank" rel="noreferrer"
        >api</a
      >
      <span class="mx-2 text-slate-300 dark:text-slate-700">|</span>
      <a class="font-medium text-slate-600 transition hover:text-sky-700 dark:text-slate-300 dark:hover:text-sky-300" href="https://github.com/somebyteorg/todb_home" target="_blank" rel="noreferrer"
        >github</a
      >
    </footer>
  </div>
</template>

<style scoped>
  .home-page {
    isolation: isolate;
  }

  .home-bg {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .home-grid {
    position: absolute;
    inset: -1px;
    background-image: linear-gradient(rgb(15 23 42 / 0.055) 1px, transparent 1px), linear-gradient(90deg, rgb(15 23 42 / 0.055) 1px, transparent 1px);
    background-size: 42px 42px;
    mask-image: linear-gradient(180deg, transparent 0%, black 18%, black 72%, transparent 100%);
  }

  .home-plate {
    position: absolute;
    border: 1px solid rgb(14 165 233 / 0.18);
    background: linear-gradient(135deg, rgb(255 255 255 / 0.72), rgb(241 245 249 / 0.18));
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.75),
      0 24px 80px rgb(15 23 42 / 0.05);
  }

  .home-plate-a {
    left: -5rem;
    top: 14%;
    width: 18rem;
    height: 11rem;
    animation: float-plate-a 10s ease-in-out infinite;
  }

  .home-plate-b {
    right: -4rem;
    bottom: 15%;
    width: 22rem;
    height: 13rem;
    border-color: rgb(16 185 129 / 0.16);
    animation: float-plate-b 12s ease-in-out infinite;
  }

  .home-rule {
    position: absolute;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgb(14 165 233 / 0.28), transparent);
  }

  .home-rule-a {
    left: 8%;
    right: 12%;
    top: 27%;
  }

  .home-rule-b {
    left: 14%;
    right: 8%;
    bottom: 28%;
    background: linear-gradient(90deg, transparent, rgb(16 185 129 / 0.24), transparent);
  }

  .home-dots {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(circle, rgb(15 23 42 / 0.12) 1px, transparent 1px);
    background-size: 28px 28px;
    opacity: 0.28;
    mask-image: linear-gradient(90deg, transparent 0%, black 24%, black 76%, transparent 100%);
  }

  :global(html.dark) .home-grid {
    background-image: linear-gradient(rgb(148 163 184 / 0.09) 1px, transparent 1px), linear-gradient(90deg, rgb(148 163 184 / 0.09) 1px, transparent 1px);
  }

  :global(html.dark) .home-plate {
    border-color: rgb(56 189 248 / 0.16);
    background: linear-gradient(135deg, rgb(15 23 42 / 0.58), rgb(2 6 23 / 0.16));
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.04),
      0 24px 80px rgb(0 0 0 / 0.22);
  }

  :global(html.dark) .home-plate-b {
    border-color: rgb(52 211 153 / 0.13);
  }

  :global(html.dark) .home-dots {
    background-image: radial-gradient(circle, rgb(226 232 240 / 0.14) 1px, transparent 1px);
    opacity: 0.2;
  }

  @keyframes float-plate-a {
    0%,
    100% {
      transform: translate3d(0, 0, 0) rotate(-12deg);
    }

    50% {
      transform: translate3d(1.2rem, -0.8rem, 0) rotate(-9deg);
    }
  }

  @keyframes float-plate-b {
    0%,
    100% {
      transform: translate3d(0, 0, 0) rotate(9deg);
    }

    50% {
      transform: translate3d(-1rem, 0.9rem, 0) rotate(6deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .home-plate-a,
    .home-plate-b {
      animation: none;
    }

    .home-plate-a {
      transform: rotate(-12deg);
    }

    .home-plate-b {
      transform: rotate(9deg);
    }
  }
</style>
