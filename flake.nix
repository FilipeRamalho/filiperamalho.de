{
  description = "Declarative development environment for filiperamalho.de";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin"
      ];
      forEachSystem = nixpkgs.lib.genAttrs systems;
    in
    {
      devShells = forEachSystem (
        system:
        let
          pkgs = import nixpkgs { inherit system; };
        in
        {
          default = pkgs.mkShell {
            packages = with pkgs; [
              bun
              cargo
              git
              mise
              pkg-config
              rustc
            ];
            shellHook = ''
              echo "Run 'mise run dev' to start the Rust backend and minista frontend."
            '';
          };
        }
      );
    };
}
