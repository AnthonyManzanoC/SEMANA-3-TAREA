namespace Tipo_Datos.Models.Entidades
{
    using System.ComponentModel.DataAnnotations;
    using System.ComponentModel.DataAnnotations.Schema;
    using Tipo_Datos.Models.Entidades.Base;

    [Table("Clientes")]
    public class ClientesModel : BaseModel
    {
        [Required(ErrorMessage = "Cammpo Requerido")]
        public string Nombres { get; set; }
        [Required(ErrorMessage = "Cammpo Requerido")]
        [EmailAddress]
        public string Email { get; set; }
        [Required(ErrorMessage = "Cammpo Requerido")]
        public string Telefono { get; set; }
        [Required(ErrorMessage = "Cammpo Requerido")]
        public string Direccion { get; set; }
        [Required(ErrorMessage = "Cammpo Requerido")]
        public string Cedula_RUC { get; set; }

    }
    public class BaseModel
    {
        public int Id { get; set; }
        public bool isDelete { get; set; } = false;
        public DateTime? Create_At { get; set; }
        public DateTime? Update_At { get; set; }
    }
}
