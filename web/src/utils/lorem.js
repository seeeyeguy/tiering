const getNParagraphsLoremIpsum = n => {
  const allLorem = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc maximus eget dui quis mollis. Fusce cursus purus a bibendum iaculis. Aliquam vitae urna vel nisl consequat tempus.",
    "Donec eu urna vehicula, auctor diam vel, aliquet urna. Aenean gravida risus velit, commodo viverra nisi vestibulum non. Aliquam turpis neque, rhoncus ac aliquam in, scelerisque eget est.",
    "Aenean tincidunt mattis orci ac porta. Duis porta libero id malesuada congue. Donec at nisl vel augue mollis iaculis. Etiam hendrerit, nunc non tempor fermentum, odio massa gravida.",
    "Mauris euismod porta turpis, vel fringilla turpis viverra pellentesque. Nullam fermentum erat et gravida fringilla. In accumsan luctus enim non hendrerit. Orci varius natoque penatibus.",
    "Sed non neque mi. Cras congue tincidunt est, id pulvinar ligula imperdiet efficitur. Phasellus finibus urna sed ultricies ullamcorper. In pharetra enim eget ligula rhoncus finibus.",
    "Donec commodo nibh bibendum ultricies ullamcorper. Nullam ac condimentum purus. Nullam non nisi sapien. Praesent odio tortor, aliquam sit amet consectetur ut, ultricies vel nisl.",
    "Praesent eu mauris ac massa ultricies aliquet. Suspendisse eget ante nibh. Ut massa dui, ornare sed rutrum vitae, luctus ac purus. Morbi sit amet libero mauris. Sed eget leo nunc.",
    "Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia Curae; Etiam eget fringilla nisl. Duis euismod gravida nulla, vel placerat enim laoreet a.",
    "Suspendisse potenti. In auctor, justo finibus ullamcorper cursus, diam metus porttitor turpis, eu iaculis neque ipsum sed diam. Donec mattis sodales lorem nec tempor.",
    "Maecenas tempor eu tortor non faucibus. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia Curae; Vestibulum in tellus est.",
    "Vivamus augue arcu, semper eu mi eu, ornare consequat neque. Aenean ut mi ac diam commodo rutrum. Proin sit amet erat sed velit tincidunt auctor. Proin libero libero.",
    "Nunc ipsum felis, egestas ac imperdiet vitae, malesuada a eros. Mauris posuere nulla vitae tristique fermentum. Maecenas ac tortor ullamcorper, consequat lorem quis.",
    "Phasellus sodales ligula quis metus vehicula, ut consectetur dui dictum. Pellentesque nec volutpat nibh. Donec quis magna dolor. Aenean laoreet massa sapien, nec posuere metus posuere vitae.",
    "Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Maecenas congue commodo metus. Etiam lectus leo, efficitur et interdum id, vulputate vitae tortor.",
    "Nam enim augue, cursus sit amet feugiat id, imperdiet ac velit. Duis feugiat nibh quis ultricies accumsan. Duis nisi libero, dapibus non eros et, ultricies hendrerit tellus.",
    "In euismod urna vitae convallis tempor. Quisque id finibus dolor. Integer vitae tempor libero, sed semper odio. Suspendisse scelerisque elit nec metus dictum, in condimentum ligula pulvinar.",
    "Vestibulum convallis nisl in ex pellentesque fermentum. Nulla semper urna eu auctor molestie. Aliquam erat volutpat. Nullam eu metus nec odio ornare feugiat. Proin egestas pretium erat, nec.",
    "Nam sit amet ornare lorem, at tempus mi. Curabitur pretium, odio in imperdiet porttitor, dui urna convallis odio, et tempus turpis dolor at elit. Phasellus mollis, dolor at sagittis pharetra.",
    "Suspendisse sit amet augue eget justo cursus consequat. Cras nec fringilla lacus, sit amet pretium risus. Vivamus lacinia commodo quam nec posuere. Duis ultrices diam sed cursus vehicula.",
    "Donec egestas viverra tempor. Aenean sodales eleifend magna id porta. Duis pharetra purus a posuere sodales. Ut aliquam erat a nisi mollis, a convallis justo fermentum. Integer gravida, nibh.",
  ];

  return allLorem.slice(0, n).join(" ");
};

export default getNParagraphsLoremIpsum;
