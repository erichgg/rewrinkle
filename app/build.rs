fn main() {
    println!("cargo:rerun-if-changed=../web/logo.ico");
    let mut it = winresource::WindowsResource::new();
    it.set_icon("../web/logo.ico").set("FileDescription", "Rewrinkle").set("ProductName", "Rewrinkle");
    it.compile().expect("the program's icon");
}
