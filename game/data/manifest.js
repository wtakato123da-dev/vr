/* Content packs. Each pack is an ordered list of data files (relative paths) loaded by js/boot.js.
   Select with ?pack=<name> or #pack=<name>; otherwise `default` is used.
   Content agents: add your pack here, e.g. main:['data/main/config.js','data/main/ch1.js', ...] and set default:'main'. */
window.GAME_PACKS={
  default:'demo',
  demo:['data/demo.js'],
};
