import Link from "next/link";
import {Brand} from "@/components/brand";
import {CartLink,StoreSectionLink} from "@/components/store-navigation";
import {Icon} from "@/components/icon";
import {NotificationBell} from "@/components/notification-bell";
import {SearchInput} from "@/components/search-input";
import {storeSupportPhoneFromEnv, whatsappUrlForPhone} from "@/domain/store-contact";
export function StoreHeader({home=false}:{home?:boolean}){
 const phone=storeSupportPhoneFromEnv();
 return <><div className="service-strip"><div className="container"><span><Icon name="location"/>معاك، لحد باب محلك في الإسكندرية</span><span className="service-contact"><a href={`tel:${phone}`}>اتصل بالمخزن <bdi dir="ltr">{phone}</bdi></a><a href={whatsappUrlForPhone(phone)} target="_blank" rel="noreferrer">واتساب</a></span><span>كراتين وبالتات كاملة · كاش أو إنستا باي</span></div></div>
 <header className="site-header store-header"><div className="container header-inner"><Brand/>
 <form action="/#products" method="get" className="header-search" role="search" aria-label="البحث في المتجر"><SearchInput id="header-product-search" scope="catalog" label="ابحث في منتجات الجملة" placeholder="محلك محتاج إيه؟ ابحث باسم المنتج أو الكود" maxLength={100}/><button type="submit" aria-label="بحث في المتجر"><Icon name="search"/></button></form>
 <div className="header-actions"><NotificationBell/><StoreSectionLink className="account-link" href="/account" label="حسابي"><Icon name="user"/><span>حسابي</span></StoreSectionLink><CartLink/></div></div>
 <div className="header-navigation"><div className="container"><nav aria-label={home?"التنقل الرئيسي":"حساب العميل"}><Link className="nav-catalog" href={home?"#products":"/#products"}><Icon name="grid"/>كل المنتجات</Link><StoreSectionLink href="/account/orders">طلباتي</StoreSectionLink>{home?<a href="#delivery">التوصيل والدفع</a>:<StoreSectionLink href="/account/addresses">العناوين</StoreSectionLink>}</nav><span className="header-delivery"><Icon name="truck"/>توصيل مجاني داخل الإسكندرية</span></div></div></header></>;
}
